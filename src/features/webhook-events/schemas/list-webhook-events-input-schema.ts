import { z } from "zod";

export const listWebhookEventsInputSchema = z.object({
  projectId: z.string().uuid(),
  favoritesOnly: z.boolean().default(false),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(50).default(20),
});

export type ListWebhookEventsInput = z.infer<
  typeof listWebhookEventsInputSchema
>;
