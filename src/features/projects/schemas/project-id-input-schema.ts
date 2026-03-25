import { z } from "zod";

export const projectIdInputSchema = z.object({
  projectId: z.string().uuid(),
});

export type ProjectIdInput = z.infer<typeof projectIdInputSchema>;
