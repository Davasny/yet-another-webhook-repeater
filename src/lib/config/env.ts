import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().min(1),
    BETTER_AUTH_SECRET: z.string().min(1),
    BETTER_AUTH_URL: z.string().url(),
    GITHUB_CLIENT_ID: z.string().min(1),
    GITHUB_CLIENT_SECRET: z.string().min(1),
    INGEST_MAX_PAYLOAD_BYTES: z.coerce
      .number()
      .int()
      .positive()
      .default(262144),
    INGEST_RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(60000),
    INGEST_RATE_LIMIT_MAX_REQUESTS: z.coerce
      .number()
      .int()
      .positive()
      .default(60),
    INGEST_REQUIRE_SIGNING_SECRET: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
    DELIVERY_TIMEOUT_MS: z.coerce.number().int().positive().default(10000),
    DELIVERY_MAX_ATTEMPTS: z.coerce.number().int().positive().max(5).default(3),
    DELIVERY_RETRY_BACKOFF_MS: z.coerce.number().int().positive().default(1000),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace"])
      .default("info"),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url(),
  },
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
    GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID,
    GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET,
    INGEST_MAX_PAYLOAD_BYTES: process.env.INGEST_MAX_PAYLOAD_BYTES,
    INGEST_RATE_LIMIT_WINDOW_MS: process.env.INGEST_RATE_LIMIT_WINDOW_MS,
    INGEST_RATE_LIMIT_MAX_REQUESTS: process.env.INGEST_RATE_LIMIT_MAX_REQUESTS,
    INGEST_REQUIRE_SIGNING_SECRET: process.env.INGEST_REQUIRE_SIGNING_SECRET,
    DELIVERY_TIMEOUT_MS: process.env.DELIVERY_TIMEOUT_MS,
    DELIVERY_MAX_ATTEMPTS: process.env.DELIVERY_MAX_ATTEMPTS,
    DELIVERY_RETRY_BACKOFF_MS: process.env.DELIVERY_RETRY_BACKOFF_MS,
    LOG_LEVEL: process.env.LOG_LEVEL,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  },
});
