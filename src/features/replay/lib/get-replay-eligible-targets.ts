import { and, asc, eq } from "drizzle-orm";

import { forwardingTargetTable } from "@/features/forwarding-targets/db";
import { db } from "@/lib/db/client";

export const getReplayEligibleTargets = async ({
  organizationId,
  projectId,
}: {
  organizationId: string;
  projectId: string;
}) => {
  return db
    .select({
      id: forwardingTargetTable.id,
      name: forwardingTargetTable.name,
      url: forwardingTargetTable.url,
      enabled: forwardingTargetTable.enabled,
      targetType: forwardingTargetTable.targetType,
      createdAt: forwardingTargetTable.createdAt,
      updatedAt: forwardingTargetTable.updatedAt,
    })
    .from(forwardingTargetTable)
    .where(
      and(
        eq(forwardingTargetTable.organizationId, organizationId),
        eq(forwardingTargetTable.projectId, projectId),
        eq(forwardingTargetTable.enabled, true),
      ),
    )
    .orderBy(asc(forwardingTargetTable.createdAt));
};
