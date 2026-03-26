import { and, eq } from "drizzle-orm";

import { deliveryAttemptTable, deliveryTable } from "@/features/deliveries/db";
import {
  deliveryMaxAttempts,
  deliveryTimeoutMs,
  getDeliveryRetryDelayMs,
  shouldRetryDelivery,
} from "@/features/deliveries/lib/delivery-policy";
import { sanitizeDeliveryTargetUrl } from "@/features/deliveries/lib/sanitize-delivery-target-url";
import { sanitizeDeliveryText } from "@/features/deliveries/lib/sanitize-delivery-text";
import {
  type ForwardingTargetType,
  forwardingTargetTable,
} from "@/features/forwarding-targets/db";
import { publishProjectDeliveryUpdated } from "@/features/realtime/lib/project-realtime-broker";
import { replayRunTable } from "@/features/replay/db";
import { webhookEventTable } from "@/features/webhook-events/db";
import { db } from "@/lib/db/client";
import { logger } from "@/lib/logger";

type ExecuteDeliveryParams = {
  deliveryId: string;
  eventId: string;
  forwardingTargetId: string;
};

const canIncludeBody = (method: string) => {
  return method !== "GET" && method !== "HEAD";
};

const sleep = async (delayMs: number) => {
  await new Promise((resolve) => {
    setTimeout(resolve, delayMs);
  });
};

const buildTargetRequest = ({
  event,
  replay,
  targetType,
}: {
  event: {
    bodyRaw: string;
    contentType: string | null;
    id: string;
    method: string;
    path: string;
    projectId: string;
    query: string;
  };
  replay: {
    actorUserId: string | null;
    id: string | null;
    source: "live" | "replay";
  };
  targetType: ForwardingTargetType;
}) => {
  if (targetType !== "http") {
    throw new Error("Unsupported forwarding target type.");
  }

  const headers = new Headers({
    "x-yawr-event-id": event.id,
    "x-yawr-original-method": event.method,
    "x-yawr-original-path": event.path,
    "x-yawr-original-query": event.query,
    "x-yawr-project-id": event.projectId,
  });

  if (event.contentType) {
    headers.set("content-type", event.contentType);
  }

  headers.set("x-yawr-delivery-source", replay.source);

  if (replay.id) {
    headers.set("x-yawr-replay-run-id", replay.id);
  }

  if (replay.actorUserId) {
    headers.set("x-yawr-replay-actor-user-id", replay.actorUserId);
  }

  return {
    headers,
    method: event.method,
    body:
      canIncludeBody(event.method) && event.bodyRaw.length > 0
        ? event.bodyRaw
        : undefined,
  } satisfies RequestInit;
};

const executeSingleDeliveryAttempt = async ({
  event,
  replay,
  target,
}: {
  event: {
    bodyRaw: string;
    contentType: string | null;
    id: string;
    method: string;
    path: string;
    projectId: string;
    query: string;
  };
  replay: {
    actorUserId: string | null;
    id: string | null;
    source: "live" | "replay";
  };
  target: {
    id: string;
    targetType: ForwardingTargetType;
    url: string;
  };
}) => {
  const startedAt = new Date();
  const startedAtMs = Date.now();

  let status: "succeeded" | "failed" = "failed";
  let responseStatus: number | null = null;
  let responseBody: string | null = null;
  let failureMessage: string | null = null;

  try {
    const abortController = new AbortController();
    const timeout = setTimeout(() => {
      abortController.abort("Delivery timeout");
    }, deliveryTimeoutMs);

    try {
      const response = await fetch(target.url, {
        ...buildTargetRequest({
          event,
          replay,
          targetType: target.targetType,
        }),
        signal: abortController.signal,
      });

      responseStatus = response.status;
      responseBody = sanitizeDeliveryText(await response.text());
      status = response.ok ? "succeeded" : "failed";
      failureMessage = response.ok
        ? null
        : sanitizeDeliveryText(
            `Target responded with HTTP ${response.status}.`,
          );
    } finally {
      clearTimeout(timeout);
    }
  } catch (error) {
    const failureReason =
      error instanceof Error && error.name === "AbortError"
        ? `Request timed out after ${deliveryTimeoutMs}ms.`
        : error instanceof Error
          ? `Request failed: ${error.message}`
          : "Unknown delivery error.";

    failureMessage = sanitizeDeliveryText(failureReason);
  }

  const finishedAt = new Date();

  return {
    durationMs: Math.max(Date.now() - startedAtMs, 0),
    failureMessage,
    finishedAt,
    responseBody,
    responseStatus,
    startedAt,
    status,
  };
};

export const executeDelivery = async ({
  deliveryId,
  eventId,
  forwardingTargetId,
}: ExecuteDeliveryParams) => {
  const record = await db
    .select({
      event: {
        id: webhookEventTable.id,
        projectId: webhookEventTable.projectId,
        method: webhookEventTable.method,
        path: webhookEventTable.path,
        query: webhookEventTable.query,
        bodyRaw: webhookEventTable.bodyRaw,
        contentType: webhookEventTable.contentType,
      },
      target: {
        id: forwardingTargetTable.id,
        maxAttempts: forwardingTargetTable.maxAttempts,
        targetType: forwardingTargetTable.targetType,
        url: forwardingTargetTable.url,
      },
      delivery: {
        source: deliveryTable.source,
      },
      replayRun: {
        actorUserId: replayRunTable.actorUserId,
        id: replayRunTable.id,
      },
    })
    .from(deliveryTable)
    .innerJoin(
      webhookEventTable,
      eq(deliveryTable.webhookEventId, webhookEventTable.id),
    )
    .innerJoin(
      forwardingTargetTable,
      eq(deliveryTable.forwardingTargetId, forwardingTargetTable.id),
    )
    .leftJoin(replayRunTable, eq(deliveryTable.replayRunId, replayRunTable.id))
    .where(
      and(
        eq(deliveryTable.id, deliveryId),
        eq(deliveryTable.webhookEventId, eventId),
        eq(deliveryTable.forwardingTargetId, forwardingTargetId),
      ),
    )
    .limit(1);

  const [result] = record;

  if (!result) {
    return;
  }

  let finalStatus: "succeeded" | "failed" = "failed";
  let finalFinishedAt = new Date();

  for (
    let attemptNumber = 1;
    attemptNumber <= Math.min(result.target.maxAttempts, deliveryMaxAttempts);
    attemptNumber += 1
  ) {
    const attempt = await executeSingleDeliveryAttempt({
      event: result.event,
      replay: {
        actorUserId: result.replayRun?.actorUserId ?? null,
        id: result.replayRun?.id ?? null,
        source: result.delivery.source,
      },
      target: result.target,
    });
    const retrying = shouldRetryDelivery({
      attemptNumber,
      responseStatus: attempt.responseStatus,
    });

    finalStatus = attempt.status;
    finalFinishedAt = attempt.finishedAt;

    await db.transaction(async (tx) => {
      await tx.insert(deliveryAttemptTable).values({
        deliveryId,
        attemptNumber,
        durationMs: attempt.durationMs,
        failureMessage: attempt.failureMessage,
        finishedAt: attempt.finishedAt,
        responseBody: attempt.responseBody,
        responseStatus: attempt.responseStatus,
        startedAt: attempt.startedAt,
        status: attempt.status,
      });

      await tx
        .update(deliveryTable)
        .set({
          deliveredAt:
            attempt.status === "succeeded" ? attempt.finishedAt : null,
          failureMessage: attempt.failureMessage,
          lastAttemptedAt: attempt.finishedAt,
          latestAttemptNumber: attemptNumber,
          responseBody: attempt.responseBody,
          responseStatus: attempt.responseStatus,
          status: retrying ? "pending" : attempt.status,
        })
        .where(eq(deliveryTable.id, deliveryId));
    });

    logger[
      attempt.status === "succeeded" ? "info" : retrying ? "warn" : "error"
    ](
      {
        attemptNumber,
        deliveryId,
        durationMs: attempt.durationMs,
        eventId,
        forwardingTargetId,
        responseStatus: attempt.responseStatus,
        retrying,
        source: result.delivery.source,
        targetUrl: sanitizeDeliveryTargetUrl(result.target.url),
      },
      attempt.status === "succeeded"
        ? "Delivery attempt succeeded."
        : retrying
          ? "Delivery attempt failed and will retry."
          : "Delivery attempt failed.",
    );

    if (!retrying) {
      break;
    }

    await sleep(getDeliveryRetryDelayMs(attemptNumber + 1));
  }

  publishProjectDeliveryUpdated({
    deliveryId,
    eventId,
    projectId: result.event.projectId,
    source: result.delivery.source,
    status: finalStatus,
    updatedAt: finalFinishedAt,
  });
};
