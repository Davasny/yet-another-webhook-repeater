import { ingestWebhookRequest } from "@/features/webhook-ingestion/lib/ingest-webhook-request";
import { createNextHonoHandler } from "@/lib/hono/create-next-hono-handler";

const handler = createNextHonoHandler((app) => {
  return app.all("/ingest/:projectKey", (context) => {
    return ingestWebhookRequest(context).then((response) => {
      return context.json(response.body, {
        headers: response.headers,
        status: response.status,
      });
    });
  });
});

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
