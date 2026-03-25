import { z } from "zod";

export const deleteForwardingTargetInputSchema = z.object({
  projectId: z.string().min(1),
  targetId: z.string().min(1),
});

export type DeleteForwardingTargetInput = z.infer<
  typeof deleteForwardingTargetInputSchema
>;
