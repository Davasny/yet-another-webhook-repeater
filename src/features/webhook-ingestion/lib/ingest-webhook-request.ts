import { enqueueEventDeliveries } from "@/features/deliveries/lib/enqueue-event-deliveries";
import { getProjectByKey } from "@/features/projects/lib/get-project-by-key";
import { publishProjectEventCreated } from "@/features/realtime/lib/project-realtime-broker";
import { webhookEventTable } from "@/features/webhook-events/db";
import { getWebhookSourceIp } from "@/features/webhook-ingestion/lib/get-webhook-source-ip";
import { normalizeWebhookRequest } from "@/features/webhook-ingestion/lib/normalize-webhook-request";
import {
  consumePublicIngestRateLimit,
  createPublicIngestRateLimitHeaders,
} from "@/features/webhook-ingestion/lib/public-ingest-rate-limit";
import { validateProjectSigningSecret } from "@/features/webhook-ingestion/lib/validate-project-signing-secret";
import { db } from "@/lib/db/client";
import { logger } from "@/lib/logger";

export const ingestWebhookRequest = async (
  context: Parameters<typeof normalizeWebhookRequest>[0],
) => {
  const projectKey = context.req.param("projectKey");

  if (!projectKey) {
    return {
      status: 400 as const,
      body: {
        message: "Project key is required.",
      },
    };
  }

  const project = await getProjectByKey(projectKey);
  const sourceIp = getWebhookSourceIp(context);

  if (!project) {
    logger.warn(
      {
        projectKey,
        sourceIp,
      },
      "Rejected ingest request for unknown project.",
    );

    return {
      status: 404 as const,
      body: {
        message: "Project not found.",
      },
    };
  }

  validateProjectSigningSecret({
    headers: context.req.raw.headers,
    signingSecret: project.signingSecret,
  });

  const rateLimit = consumePublicIngestRateLimit({
    projectId: project.id,
    sourceIp,
  });

  const normalizedRequest = await normalizeWebhookRequest(context);
  const [event] = await db
    .insert(webhookEventTable)
    .values({
      projectId: project.id,
      method: normalizedRequest.method,
      path: normalizedRequest.path,
      query: normalizedRequest.query,
      headers: normalizedRequest.headers,
      bodyRaw: normalizedRequest.bodyRaw,
      bodyParsed: normalizedRequest.bodyParsed,
      contentType: normalizedRequest.contentType,
      bodySizeBytes: normalizedRequest.bodySizeBytes,
      sourceIp: normalizedRequest.sourceIp,
      userAgent: normalizedRequest.userAgent,
    })
    .returning({
      id: webhookEventTable.id,
      receivedAt: webhookEventTable.receivedAt,
    });

  publishProjectEventCreated({
    eventId: event.id,
    projectId: project.id,
    receivedAt: event.receivedAt,
  });

  void enqueueEventDeliveries({
    eventId: event.id,
    projectId: project.id,
  }).catch((error) => {
    logger.error(
      {
        error,
        eventId: event.id,
        projectId: project.id,
      },
      "Failed to enqueue event deliveries.",
    );
  });

  logger.info(
    {
      bodySizeBytes: normalizedRequest.bodySizeBytes,
      eventId: event.id,
      method: normalizedRequest.method,
      path: normalizedRequest.path,
      projectId: project.id,
      sourceIp: normalizedRequest.sourceIp,
    },
    "Accepted webhook ingest request.",
  );

  return {
    headers: createPublicIngestRateLimitHeaders(rateLimit),
    status: 202 as const,
    body: {
      eventId: event.id,
      received: true,
    },
  };
};
