import { apiRequest } from "@/entrypoints/cli/api-client";
import { clearCliSession, readCliConfig } from "@/entrypoints/cli/config";

export const runLogoutCommand = async () => {
  const config = await readCliConfig();

  if (config.sessionToken) {
    await apiRequest(config.baseUrl, "/api/cli/device/session", {
      accessToken: config.sessionToken,
      method: "DELETE",
    }).catch(() => undefined);
  }

  await clearCliSession();
  console.info("Signed out of the CLI session.");
};
