import { z } from "zod";

export const updateForwardingTargetInputSchema = z.object({
  projectId: z.string().min(1),
  targetId: z.string().min(1),
  name: z.string().trim().min(1).max(100),
  url: z.url().trim().max(2000),
  maxAttempts: z.coerce.number().int().min(1).max(5),
  enabled: z.boolean(),
});

export type UpdateForwardingTargetInput = z.infer<
  typeof updateForwardingTargetInputSchema
>;
