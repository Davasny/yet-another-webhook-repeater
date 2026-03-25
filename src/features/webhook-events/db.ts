import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";

import { projectTable } from "@/features/projects/db";

export const webhookEventTable = pgTable(
  "webhook_event",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    projectId: text("project_id")
      .notNull()
      .references(() => projectTable.id, { onDelete: "cascade" }),
    receivedAt: timestamp("received_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    method: text("method").notNull(),
    path: text("path").notNull(),
    query: text("query").notNull(),
    headers: jsonb("headers").$type<Record<string, string>>().notNull(),
    bodyRaw: text("body_raw").notNull(),
    bodyParsed: jsonb("body_parsed").$type<unknown | null>(),
    contentType: text("content_type"),
    bodySizeBytes: integer("body_size_bytes").notNull(),
    sourceIp: text("source_ip"),
    userAgent: text("user_agent"),
  },
  (table) => {
    return {
      projectReceivedAtIndex: index("webhook_event_project_received_at_idx").on(
        table.projectId,
        table.receivedAt,
      ),
    };
  },
);
