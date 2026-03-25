import { z } from "zod";

export const createProjectInputSchema = z.object({
  name: z.string().trim().min(2).max(64),
});

export type CreateProjectInput = z.infer<typeof createProjectInputSchema>;
