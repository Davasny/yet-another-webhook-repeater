import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { bearer, deviceAuthorization, organization } from "better-auth/plugins";

import * as authSchema from "@/features/auth/db";
import { env } from "@/lib/config/env";
import { db } from "@/lib/db/client";

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: [env.NEXT_PUBLIC_APP_URL],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: authSchema,
  }),
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
      redirectURI: `${env.BETTER_AUTH_URL}/api/auth/callback/github`,
    },
  },
  plugins: [
    bearer(),
    deviceAuthorization({
      verificationUri: "/cli/device",
    }),
    organization({
      schema: {
        organization: {
          additionalFields: {
            createdByUserId: {
              type: "string",
              input: true,
              required: true,
            },
          },
        },
      },
    }),
  ],
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
  },
  experimental: {
    joins: true,
  },
});
