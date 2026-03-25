import { auth } from "@/features/auth/lib/auth";

export const getBrowserSessionFromHeaders = async (headers: Headers) => {
  return auth.api.getSession({
    headers,
  });
};
