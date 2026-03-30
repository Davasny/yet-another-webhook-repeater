"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { getQueryClient } from "@/lib/trpc/get-query-client";
import { TrpcReactProvider } from "@/lib/trpc/trpc-react-provider";

export const AppProviders = ({ children }: { children: ReactNode }) => {
  const queryClient = getQueryClient();

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TrpcReactProvider queryClient={queryClient}>
          {children}
        </TrpcReactProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};
