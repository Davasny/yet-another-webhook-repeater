import { z } from "zod";

import { organizationMemberRoleSchema } from "@/features/organizations/schemas/organization-member-role-schema";

export const updateOrganizationMemberRoleInputSchema = z.object({
  memberId: z.string().min(1).max(200),
  role: organizationMemberRoleSchema,
});

export type UpdateOrganizationMemberRoleInput = z.infer<
  typeof updateOrganizationMemberRoleInputSchema
>;
