import { z } from "zod";

export const createForwardingTargetInputSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().trim().min(1).max(100),
  url: z.url().trim().max(2000),
  maxAttempts: z.coerce.number().int().min(1).max(5),
});

export type CreateForwardingTargetInput = z.infer<
  typeof createForwardingTargetInputSchema
>;
