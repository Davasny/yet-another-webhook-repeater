import { env } from "@/lib/config/env";

export const ingestMaxPayloadBytes = env.INGEST_MAX_PAYLOAD_BYTES;
export const ingestRateLimitMaxRequests = env.INGEST_RATE_LIMIT_MAX_REQUESTS;
export const ingestRateLimitWindowMs = env.INGEST_RATE_LIMIT_WINDOW_MS;
export const ingestRequiresSigningSecret = env.INGEST_REQUIRE_SIGNING_SECRET;
export const ingestSigningSecretHeader = "x-yawr-signing-secret";
