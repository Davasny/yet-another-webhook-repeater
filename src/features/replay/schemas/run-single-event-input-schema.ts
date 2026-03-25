import { z } from "zod";

export const runSingleEventInputSchema = z.object({
  projectId: z.string().uuid(),
  eventId: z.string().uuid(),
  targetIds: z.array(z.string().uuid()).min(1).max(50),
});

export type RunSingleEventInput = z.infer<typeof runSingleEventInputSchema>;
