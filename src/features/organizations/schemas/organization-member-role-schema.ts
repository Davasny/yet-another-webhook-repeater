import { z } from "zod";

export const organizationMemberRoleSchema = z.enum(["owner", "member"]);

export type OrganizationMemberRole = z.infer<
  typeof organizationMemberRoleSchema
>;
