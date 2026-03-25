import { handle } from "hono/vercel";

import { createHonoApp } from "@/lib/hono/create-hono-app";

export const createNextHonoHandler = (
  registerRoutes: (
    app: ReturnType<typeof createHonoApp>,
  ) => ReturnType<typeof createHonoApp>,
) => {
  const app = registerRoutes(createHonoApp());

  return handle(app);
};
