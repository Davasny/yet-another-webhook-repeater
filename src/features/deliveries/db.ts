import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";

import { forwardingTargetTable } from "@/features/forwarding-targets/db";
import { replayRunTable } from "@/features/replay/db";
import { webhookEventTable } from "@/features/webhook-events/db";

export type DeliveryStatus = "pending" | "succeeded" | "failed";
export type DeliverySource = "live" | "replay";

export const deliveryTable = pgTable(
  "delivery",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    webhookEventId: text("webhook_event_id")
      .notNull()
      .references(() => webhookEventTable.id, { onDelete: "cascade" }),
    forwardingTargetId: text("forwarding_target_id")
      .notNull()
      .references(() => forwardingTargetTable.id, { onDelete: "cascade" }),
    source: text("source").$type<DeliverySource>().notNull().default("live"),
    replayRunId: text("replay_run_id").references(() => replayRunTable.id, {
      onDelete: "set null",
    }),
    status: text("status").$type<DeliveryStatus>().notNull(),
    latestAttemptNumber: integer("latest_attempt_number").default(0).notNull(),
    lastAttemptedAt: timestamp("last_attempted_at", { withTimezone: true }),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    responseStatus: integer("response_status"),
    responseBody: text("response_body"),
    failureMessage: text("failure_message"),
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
      eventCreatedAtIndex: index("delivery_event_created_at_idx").on(
        table.webhookEventId,
        table.createdAt,
      ),
      replayRunCreatedAtIndex: index("delivery_replay_run_created_at_idx").on(
        table.replayRunId,
        table.createdAt,
      ),
      eventTargetSourceIndex: index("delivery_event_target_source_idx").on(
        table.webhookEventId,
        table.forwardingTargetId,
        table.source,
      ),
    };
  },
);

export const deliveryAttemptTable = pgTable(
  "delivery_attempt",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    deliveryId: text("delivery_id")
      .notNull()
      .references(() => deliveryTable.id, { onDelete: "cascade" }),
    attemptNumber: integer("attempt_number").notNull(),
    status: text("status").$type<DeliveryStatus>().notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }).notNull(),
    durationMs: integer("duration_ms").notNull(),
    responseStatus: integer("response_status"),
    responseBody: text("response_body"),
    failureMessage: text("failure_message"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => {
    return {
      deliveryAttemptUniqueIndex: uniqueIndex("delivery_attempt_unique_idx").on(
        table.deliveryId,
        table.attemptNumber,
      ),
      deliveryCreatedAtIndex: index(
        "delivery_attempt_delivery_created_at_idx",
      ).on(table.deliveryId, table.createdAt),
    };
  },
);
