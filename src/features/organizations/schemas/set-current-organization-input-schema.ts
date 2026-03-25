import { z } from "zod";

export const setCurrentOrganizationInputSchema = z.object({
  organizationId: z.string().uuid(),
});

export type SetCurrentOrganizationInput = z.infer<
  typeof setCurrentOrganizationInputSchema
>;
