import { createAuthClient } from "better-auth/client";
import { deviceAuthorizationClient } from "better-auth/client/plugins";

export const createCliAuthClient = (baseURL: string) => {
  return createAuthClient({
    baseURL,
    plugins: [deviceAuthorizationClient()],
  });
};
