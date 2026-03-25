import { defineConfig } from "drizzle-kit";
import { env } from "@/lib/config/env";

export default defineConfig({
  schema: ["./src/features/**/db.ts"],
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: env.DATABASE_URL,
  },
});
