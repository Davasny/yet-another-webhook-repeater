import {
  ingestRateLimitMaxRequests,
  ingestRateLimitWindowMs,
} from "@/features/webhook-ingestion/lib/constants";
import { HonoRouteError } from "@/lib/hono/route-error";

type RateLimitRecord = {
  count: number;
  resetAt: number;
};

const rateLimitStore = new Map<string, RateLimitRecord>();

const getRateLimitKey = ({
  projectId,
  sourceIp,
}: {
  projectId: string;
  sourceIp: string | null;
}) => {
  return `${projectId}:${sourceIp ?? "unknown"}`;
};

const pruneExpiredRateLimitEntries = (now: number) => {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt <= now) {
      rateLimitStore.delete(key);
    }
  }
};

export const consumePublicIngestRateLimit = ({
  projectId,
  sourceIp,
}: {
  projectId: string;
  sourceIp: string | null;
}) => {
  const now = Date.now();

  pruneExpiredRateLimitEntries(now);

  const key = getRateLimitKey({ projectId, sourceIp });
  const existing = rateLimitStore.get(key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + ingestRateLimitWindowMs;

    rateLimitStore.set(key, {
      count: 1,
      resetAt,
    });

    return {
      limit: ingestRateLimitMaxRequests,
      remaining: Math.max(ingestRateLimitMaxRequests - 1, 0),
      resetAt,
    };
  }

  if (existing.count >= ingestRateLimitMaxRequests) {
    const retryAfterSeconds = Math.max(
      Math.ceil((existing.resetAt - now) / 1000),
      1,
    );

    throw new HonoRouteError({
      headers: {
        "retry-after": retryAfterSeconds.toString(),
      },
      message: "Rate limit exceeded.",
      status: 429,
    });
  }

  existing.count += 1;
  rateLimitStore.set(key, existing);

  return {
    limit: ingestRateLimitMaxRequests,
    remaining: Math.max(ingestRateLimitMaxRequests - existing.count, 0),
    resetAt: existing.resetAt,
  };
};

export const createPublicIngestRateLimitHeaders = ({
  limit,
  remaining,
  resetAt,
}: {
  limit: number;
  remaining: number;
  resetAt: number;
}) => {
  return {
    "x-ratelimit-limit": limit.toString(),
    "x-ratelimit-remaining": remaining.toString(),
    "x-ratelimit-reset": new Date(resetAt).toISOString(),
  } satisfies Record<string, string>;
};
