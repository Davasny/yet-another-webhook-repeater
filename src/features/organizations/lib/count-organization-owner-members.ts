import { eq } from "drizzle-orm";

import { isOrganizationOwnerRole } from "@/features/organizations/lib/is-organization-owner-role";
import { memberTable } from "@/lib/db/auth-schema";
import { db } from "@/lib/db/client";

export const countOrganizationOwnerMembers = async (organizationId: string) => {
  const members = await db
    .select({
      role: memberTable.role,
    })
    .from(memberTable)
    .where(eq(memberTable.organizationId, organizationId));

  return members.filter((member) => isOrganizationOwnerRole(member.role))
    .length;
};
