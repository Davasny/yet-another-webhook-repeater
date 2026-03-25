import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";

import { organizationTable } from "@/features/organizations/db";
import { projectTable } from "@/features/projects/db";
import { webhookEventTable } from "@/features/webhook-events/db";
import { userTable } from "@/lib/db/auth-schema";

export const replayRunTable = pgTable(
  "replay_run",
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
    webhookEventId: text("webhook_event_id")
      .notNull()
      .references(() => webhookEventTable.id, { onDelete: "cascade" }),
    actorUserId: text("actor_user_id")
      .notNull()
      .references(() => userTable.id, { onDelete: "restrict" }),
    selectedTargetIds: jsonb("selected_target_ids").$type<string[]>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => {
    return {
      eventCreatedAtIndex: index("replay_run_event_created_at_idx").on(
        table.webhookEventId,
        table.createdAt,
      ),
      projectCreatedAtIndex: index("replay_run_project_created_at_idx").on(
        table.projectId,
        table.createdAt,
      ),
    };
  },
);
