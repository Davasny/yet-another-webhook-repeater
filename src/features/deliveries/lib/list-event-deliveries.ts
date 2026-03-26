import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { deliveryAttemptTable, deliveryTable } from "@/features/deliveries/db";
import { forwardingTargetTable } from "@/features/forwarding-targets/db";
import { replayRunTable } from "@/features/replay/db";
import { userTable } from "@/lib/db/auth-schema";
import { db } from "@/lib/db/client";

export const listEventDeliveries = async ({
  eventId,
  projectId,
}: {
  eventId: string;
  projectId: string;
}) => {
  const deliveries = await db
    .select({
      id: deliveryTable.id,
      source: deliveryTable.source,
      status: deliveryTable.status,
      latestAttemptNumber: deliveryTable.latestAttemptNumber,
      lastAttemptedAt: deliveryTable.lastAttemptedAt,
      deliveredAt: deliveryTable.deliveredAt,
      responseStatus: deliveryTable.responseStatus,
      responseBody: deliveryTable.responseBody,
      failureMessage: deliveryTable.failureMessage,
      createdAt: deliveryTable.createdAt,
      replayRun: {
        actorUserId: replayRunTable.actorUserId,
        createdAt: replayRunTable.createdAt,
        id: replayRunTable.id,
        actorName: userTable.name,
        actorEmail: userTable.email,
      },
      target: {
        id: forwardingTargetTable.id,
        name: forwardingTargetTable.name,
        url: forwardingTargetTable.url,
        enabled: forwardingTargetTable.enabled,
        targetType: forwardingTargetTable.targetType,
      },
    })
    .from(deliveryTable)
    .leftJoin(replayRunTable, eq(deliveryTable.replayRunId, replayRunTable.id))
    .leftJoin(userTable, eq(replayRunTable.actorUserId, userTable.id))
    .innerJoin(
      forwardingTargetTable,
      eq(deliveryTable.forwardingTargetId, forwardingTargetTable.id),
    )
    .where(
      and(
        eq(deliveryTable.webhookEventId, eventId),
        eq(forwardingTargetTable.projectId, projectId),
      ),
    )
    .orderBy(desc(deliveryTable.createdAt));

  if (deliveries.length === 0) {
    return [];
  }

  const deliveryIds = deliveries.map((delivery) => delivery.id);
  const attempts = await db
    .select({
      id: deliveryAttemptTable.id,
      deliveryId: deliveryAttemptTable.deliveryId,
      attemptNumber: deliveryAttemptTable.attemptNumber,
      status: deliveryAttemptTable.status,
      startedAt: deliveryAttemptTable.startedAt,
      finishedAt: deliveryAttemptTable.finishedAt,
      durationMs: deliveryAttemptTable.durationMs,
      responseStatus: deliveryAttemptTable.responseStatus,
      responseBody: deliveryAttemptTable.responseBody,
      failureMessage: deliveryAttemptTable.failureMessage,
      createdAt: deliveryAttemptTable.createdAt,
    })
    .from(deliveryAttemptTable)
    .where(inArray(deliveryAttemptTable.deliveryId, deliveryIds))
    .orderBy(
      asc(deliveryAttemptTable.deliveryId),
      asc(deliveryAttemptTable.attemptNumber),
    );

  const attemptsByDeliveryId = new Map<string, typeof attempts>();

  for (const attempt of attempts) {
    const deliveryAttempts = attemptsByDeliveryId.get(attempt.deliveryId) ?? [];
    deliveryAttempts.push(attempt);
    attemptsByDeliveryId.set(attempt.deliveryId, deliveryAttempts);
  }

  return deliveries.map((delivery) => ({
    ...delivery,
    attempts: attemptsByDeliveryId.get(delivery.id) ?? [],
  }));
};
