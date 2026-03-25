import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { logger } from "@/lib/logger";
import { appRouter } from "@/lib/trpc/app-router";
import { createTrpcContext } from "@/lib/trpc/create-context";

const handler = (request: Request) => {
  return fetchRequestHandler({
    createContext: createTrpcContext,
    endpoint: "/api/trpc",
    onError({ error, path, req, type }) {
      logger.error(
        {
          error,
          method: req.method,
          path,
          type,
        },
        "tRPC request failed.",
      );
    },
    req: request,
    router: appRouter,
  });
};

export { handler as GET, handler as POST };
