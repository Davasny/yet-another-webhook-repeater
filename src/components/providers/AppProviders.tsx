"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { getQueryClient } from "@/lib/trpc/get-query-client";
import { TrpcReactProvider } from "@/lib/trpc/TrpcReactProvider";

export const AppProviders = ({ children }: { children: ReactNode }) => {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <TrpcReactProvider queryClient={queryClient}>
        {children}
      </TrpcReactProvider>
    </QueryClientProvider>
  );
};
