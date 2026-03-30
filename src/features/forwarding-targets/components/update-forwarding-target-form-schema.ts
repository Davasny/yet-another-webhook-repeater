import { z } from "zod";

export const updateForwardingTargetFormSchema = z.object({
  enabled: z.boolean(),
  maxAttempts: z.number().int().min(1).max(5),
  name: z.string().trim().min(2),
  url: z.string().trim().url(),
});

export type UpdateForwardingTargetFormValues = z.infer<
  typeof updateForwardingTargetFormSchema
>;
