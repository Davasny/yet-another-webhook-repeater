"use client";

import {
  deviceAuthorizationClient,
  inferOrgAdditionalFields,
  organizationClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import type { auth } from "@/features/auth/lib/auth";

export const authClient = createAuthClient({
  plugins: [
    deviceAuthorizationClient(),
    organizationClient({
      schema: inferOrgAdditionalFields<typeof auth>(),
    }),
  ],
});
