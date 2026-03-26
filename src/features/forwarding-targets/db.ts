import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";

import { organizationTable } from "@/features/organizations/db";
import { projectTable } from "@/features/projects/db";

export type ForwardingTargetType = "http";

export const forwardingTargetTable = pgTable(
  "forwarding_target",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizationTable.id, { onDelete: "cascade" }),
    projectId: text("project_id")
      .notNull()
      .references(() => projectTable.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    targetType: text("target_type").$type<ForwardingTargetType>().notNull(),
    url: text("url").notNull(),
    maxAttempts: integer("max_attempts").default(3).notNull(),
    enabled: boolean("enabled").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => {
    return {
      organizationProjectIndex: index(
        "forwarding_target_organization_project_idx",
      ).on(table.organizationId, table.projectId),
      projectEnabledIndex: index("forwarding_target_project_enabled_idx").on(
        table.projectId,
        table.enabled,
      ),
    };
  },
);
