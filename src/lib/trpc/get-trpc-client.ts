"use client";

import { createTRPCClient, httpBatchLink } from "@trpc/client";
import superjson from "superjson";

import type { AppRouter } from "@/lib/trpc/app-router";
import { getBaseUrl } from "@/lib/trpc/get-base-url";

let trpcClient: ReturnType<typeof createTRPCClient<AppRouter>> | undefined;

export const getTrpcClient = () => {
  if (trpcClient) {
    return trpcClient;
  }

  trpcClient = createTRPCClient<AppRouter>({
    links: [
      httpBatchLink({
        transformer: superjson,
        url: `${getBaseUrl()}/api/trpc`,
      }),
    ],
  });

  return trpcClient;
};
