import { z } from "zod";

export const createOrganizationInputSchema = z.object({
  name: z.string().trim().min(2).max(64),
});

export type CreateOrganizationInput = z.infer<
  typeof createOrganizationInputSchema
>;
