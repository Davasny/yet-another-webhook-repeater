import type { Context } from "hono";

import { ingestMaxPayloadBytes } from "@/features/webhook-ingestion/lib/constants";
import { getWebhookSourceIp } from "@/features/webhook-ingestion/lib/get-webhook-source-ip";
import { parseWebhookBody } from "@/features/webhook-ingestion/lib/parse-webhook-body";
import { readWebhookBody } from "@/features/webhook-ingestion/lib/read-webhook-body";

export const normalizeWebhookRequest = async (context: Context) => {
  const requestUrl = new URL(context.req.url);
  const contentType = context.req.header("content-type") ?? null;
  const requestBody = await readWebhookBody({
    maxPayloadBytes: ingestMaxPayloadBytes,
    request: context.req.raw,
  });
  const bodyRaw = new TextDecoder().decode(requestBody);

  return {
    bodyParsed: parseWebhookBody(bodyRaw, contentType),
    bodyRaw,
    bodySizeBytes: requestBody.byteLength,
    contentType,
    headers: Object.fromEntries(context.req.raw.headers.entries()),
    method: context.req.method,
    path: requestUrl.pathname,
    query: requestUrl.search,
    sourceIp: getWebhookSourceIp(context),
    userAgent: context.req.header("user-agent") ?? null,
  };
};
