import { asc, eq } from "drizzle-orm";
import { memberTable, organizationTable } from "@/lib/db/auth-schema";
import { db } from "@/lib/db/client";

export const getUserMemberships = async (userId: string) => {
  return db
    .select({
      membershipId: memberTable.id,
      role: memberTable.role,
      organizationId: organizationTable.id,
      organizationName: organizationTable.name,
      organizationSlug: organizationTable.slug,
      organizationCreatedAt: organizationTable.createdAt,
    })
    .from(memberTable)
    .innerJoin(
      organizationTable,
      eq(memberTable.organizationId, organizationTable.id),
    )
    .where(eq(memberTable.userId, userId))
    .orderBy(asc(organizationTable.createdAt));
};
