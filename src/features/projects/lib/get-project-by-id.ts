import { and, eq, isNull } from "drizzle-orm";

import { projectTable } from "@/features/projects/db";
import { db } from "@/lib/db/client";

export const getProjectById = async (
  projectId: string,
  organizationId: string,
) => {
  return db.query.project.findFirst({
    where: and(
      eq(projectTable.id, projectId),
      eq(projectTable.organizationId, organizationId),
      isNull(projectTable.archivedAt),
    ),
  });
};
