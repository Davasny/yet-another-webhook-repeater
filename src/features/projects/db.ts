import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";

import { organizationTable } from "@/features/organizations/db";

export const projectTable = pgTable(
  "project",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizationTable.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    projectKey: text("project_key").notNull().unique(),
    signingSecret: text("signing_secret").notNull(),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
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
      organizationIdIndex: index("project_organization_id_idx").on(
        table.organizationId,
      ),
      organizationNameIndex: index("project_organization_name_idx").on(
        table.organizationId,
        table.name,
      ),
    };
  },
);
