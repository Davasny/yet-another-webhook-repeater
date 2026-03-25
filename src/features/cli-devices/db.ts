import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";
import { organizationTable } from "@/features/organizations/db";
import { userTable } from "@/lib/db/auth-schema";

export const cliDeviceAuthRequestStatuses = [
  "pending",
  "approved",
  "consumed",
  "denied",
  "expired",
] as const;

export type CliDeviceAuthRequestStatus =
  (typeof cliDeviceAuthRequestStatuses)[number];

export const cliDeviceTable = pgTable(
  "cli_device",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    deviceIdentifier: text("device_identifier").notNull(),
    displayName: text("display_name").notNull(),
    hostname: text("hostname").notNull(),
    platform: text("platform").notNull(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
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
      deviceIdentifierUniqueIndex: uniqueIndex("cli_device_identifier_idx").on(
        table.deviceIdentifier,
      ),
    };
  },
);

export const cliDeviceAuthRequestTable = pgTable(
  "cli_device_auth_request",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    cliDeviceId: text("cli_device_id")
      .notNull()
      .references(() => cliDeviceTable.id, { onDelete: "cascade" }),
    userCode: text("user_code").notNull(),
    deviceCodeHash: text("device_code_hash").notNull(),
    status: text("status").$type<CliDeviceAuthRequestStatus>().notNull(),
    approvedByUserId: text("approved_by_user_id").references(
      () => userTable.id,
      {
        onDelete: "set null",
      },
    ),
    approvedOrganizationId: text("approved_organization_id").references(
      () => organizationTable.id,
      { onDelete: "set null" },
    ),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    exchangedAt: timestamp("exchanged_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => {
    return {
      cliDeviceCreatedAtIndex: index(
        "cli_device_auth_request_device_created_idx",
      ).on(table.cliDeviceId, table.createdAt),
      deviceCodeHashUniqueIndex: uniqueIndex(
        "cli_device_auth_request_device_code_hash_idx",
      ).on(table.deviceCodeHash),
      userCodeUniqueIndex: uniqueIndex(
        "cli_device_auth_request_user_code_idx",
      ).on(table.userCode),
    };
  },
);

export const cliDeviceSessionTable = pgTable(
  "cli_device_session",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    cliDeviceId: text("cli_device_id")
      .notNull()
      .references(() => cliDeviceTable.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => userTable.id, { onDelete: "cascade" }),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizationTable.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => {
    return {
      organizationCreatedAtIndex: index(
        "cli_device_session_org_created_idx",
      ).on(table.organizationId, table.createdAt),
      tokenHashUniqueIndex: uniqueIndex("cli_device_session_token_hash_idx").on(
        table.tokenHash,
      ),
    };
  },
);
