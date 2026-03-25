import { z } from "zod";

export const listReplayForEventInputSchema = z.object({
  projectId: z.string().uuid(),
  eventId: z.string().uuid(),
});

export type ListReplayForEventInput = z.infer<
  typeof listReplayForEventInputSchema
>;
