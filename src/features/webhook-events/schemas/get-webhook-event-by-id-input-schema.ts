import { z } from "zod";

export const getWebhookEventByIdInputSchema = z.object({
  projectId: z.string().uuid(),
  eventId: z.string().uuid(),
});

export type GetWebhookEventByIdInput = z.infer<
  typeof getWebhookEventByIdInputSchema
>;
