import { z } from "zod";

export const createForwardingTargetFormSchema = z.object({
  maxAttempts: z.number().int().min(1).max(5),
  name: z.string().trim().min(2),
  url: z.string().trim().url(),
});

export type CreateForwardingTargetFormValues = z.infer<
  typeof createForwardingTargetFormSchema
>;
