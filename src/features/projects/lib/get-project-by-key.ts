import { and, eq, isNull } from "drizzle-orm";

import { projectTable } from "@/features/projects/db";
import { db } from "@/lib/db/client";

export const getProjectByKey = async (projectKey: string) => {
  return db.query.project.findFirst({
    where: and(
      eq(projectTable.projectKey, projectKey),
      isNull(projectTable.archivedAt),
    ),
  });
};
