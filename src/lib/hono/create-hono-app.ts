import { Hono } from "hono";

import { isHonoRouteError } from "@/lib/hono/route-error";
import { logger } from "@/lib/logger";

export const createHonoApp = () => {
  const app = new Hono().basePath("/api");

  app.notFound((context) => {
    return context.json({ message: "Not found." }, 404);
  });

  app.onError((error, context) => {
    if (isHonoRouteError(error)) {
      logger.warn(
        {
          method: context.req.method,
          path: context.req.path,
          status: error.status,
        },
        error.message,
      );

      if (error.headers) {
        for (const [key, value] of new Headers(error.headers).entries()) {
          context.header(key, value);
        }
      }

      return context.json(
        { message: error.message },
        error.status as 400 | 401 | 404 | 413 | 429 | 500,
      );
    }

    logger.error(
      {
        error,
        method: context.req.method,
        path: context.req.path,
      },
      "Unhandled API route error.",
    );

    return context.json({ message: "Request failed." }, 500);
  });

  return app;
};
