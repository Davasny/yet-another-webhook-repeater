import { headers } from "next/headers";

import { auth } from "@/features/auth/lib/auth";

export const getSession = async () => {
  return auth.api.getSession({
    headers: await headers(),
  });
};
