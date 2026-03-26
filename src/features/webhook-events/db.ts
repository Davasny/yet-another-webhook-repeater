import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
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

export const webhookEventFavoriteTable = pgTable(
  "webhook_event_favorite",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    projectId: text("project_id")
      .notNull()
      .references(() => projectTable.id, { onDelete: "cascade" }),
    webhookEventId: text("webhook_event_id")
      .notNull()
      .references(() => webhookEventTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => {
    return {
      projectCreatedAtIndex: index(
        "webhook_event_favorite_project_created_at_idx",
      ).on(table.projectId, table.createdAt),
      eventIdIndex: index("webhook_event_favorite_event_id_idx").on(
        table.webhookEventId,
      ),
      projectEventUniqueIndex: uniqueIndex(
        "webhook_event_favorite_project_event_uidx",
      ).on(table.projectId, table.webhookEventId),
    };
  },
);
