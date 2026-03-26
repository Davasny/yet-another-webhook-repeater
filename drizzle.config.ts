import { defineConfig } from "drizzle-kit";
import { env } from "@/lib/config/env";

export default defineConfig({
  schema: [
    "./src/features/auth/db.ts",
    "./src/features/deliveries/db.ts",
    "./src/features/forwarding-targets/db.ts",
    "./src/features/projects/db.ts",
    "./src/features/replay/db.ts",
    "./src/features/webhook-events/db.ts",
  ],
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: env.DATABASE_URL,
  },
});
