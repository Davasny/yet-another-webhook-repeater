import type { Context } from "hono";

export const getWebhookSourceIp = (context: Context) => {
  return context.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
};
