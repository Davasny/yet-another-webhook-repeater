import { z } from "zod";

export const updateProjectInputSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().trim().min(2).max(64),
});

export type UpdateProjectInput = z.infer<typeof updateProjectInputSchema>;
