import { z } from "zod";

import { organizationMemberRoleSchema } from "@/features/organizations/schemas/organization-member-role-schema";

export const addOrganizationMemberInputSchema = z.object({
  email: z.string().trim().email(),
  role: organizationMemberRoleSchema,
});

export type AddOrganizationMemberInput = z.infer<
  typeof addOrganizationMemberInputSchema
>;
