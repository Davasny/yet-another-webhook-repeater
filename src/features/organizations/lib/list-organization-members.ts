import { asc, eq } from "drizzle-orm";

import { memberTable, userTable } from "@/lib/db/auth-schema";
import { db } from "@/lib/db/client";

export const listOrganizationMembers = async (organizationId: string) => {
  return db
    .select({
      createdAt: memberTable.createdAt,
      email: userTable.email,
      memberId: memberTable.id,
      name: userTable.name,
      role: memberTable.role,
      userId: memberTable.userId,
    })
    .from(memberTable)
    .innerJoin(userTable, eq(memberTable.userId, userTable.id))
    .where(eq(memberTable.organizationId, organizationId))
    .orderBy(asc(memberTable.createdAt));
};
