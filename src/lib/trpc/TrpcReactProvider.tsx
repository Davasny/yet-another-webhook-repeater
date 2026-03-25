"use client";

import type { QueryClient } from "@tanstack/react-query";
import { createTRPCContext } from "@trpc/tanstack-react-query";
import type { PropsWithChildren } from "react";

import type { AppRouter } from "@/lib/trpc/app-router";
import { getTrpcClient } from "@/lib/trpc/get-trpc-client";

const { TRPCProvider, useTRPC } = createTRPCContext<AppRouter>();

export { useTRPC };

export const TrpcReactProvider = ({
  children,
  queryClient,
}: PropsWithChildren<{ queryClient: QueryClient }>) => {
  return (
    <TRPCProvider queryClient={queryClient} trpcClient={getTrpcClient()}>
      {children}
    </TRPCProvider>
  );
};
