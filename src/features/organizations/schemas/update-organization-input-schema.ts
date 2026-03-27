import { z } from "zod";

export const updateOrganizationInputSchema = z.object({
  name: z.string().trim().min(2).max(64),
});

export type UpdateOrganizationInput = z.infer<
  typeof updateOrganizationInputSchema
>;
