import open from "open";
import { apiRequest, CliApiError } from "@/entrypoints/cli/api-client";
import { createCliAuthClient } from "@/entrypoints/cli/auth-client";
import { readCliConfig, writeCliConfig } from "@/entrypoints/cli/config";
import { cliDeviceClientId } from "@/features/cli-devices/lib/constants";

const sleep = (durationMs: number) => {
  return new Promise((resolve) => setTimeout(resolve, durationMs));
};

type LoginOptions = {
  baseUrl?: string;
};

type CliProjectsResponse = {
  organization: {
    id: string;
    name: string;
  };
  projects: Array<{
    id: string;
    name: string;
    projectKey: string;
    slug: string;
  }>;
};

export const runLoginCommand = async (options: LoginOptions) => {
  const config = await readCliConfig();
  const baseUrl = options.baseUrl ?? config.baseUrl;
  const authClient = createCliAuthClient(baseUrl);
  const { data: codeResponse, error: codeError } = await authClient.device.code(
    {
      client_id: cliDeviceClientId,
      scope: "openid profile email",
    },
  );

  if (codeError || !codeResponse) {
    throw new Error(
      codeError?.error_description ?? "Failed to request device authorization.",
    );
  }

  const verificationUri =
    codeResponse.verification_uri_complete ?? codeResponse.verification_uri;

  console.info(`Open: ${verificationUri}`);
  console.info(`Code: ${codeResponse.user_code}`);
  console.info(
    "Approve the request in a browser already signed in with GitHub.",
  );

  await open(verificationUri).catch(() => undefined);

  const expiresAtMs = Date.now() + codeResponse.expires_in * 1000;
  let pollingIntervalSeconds = codeResponse.interval ?? 5;

  while (Date.now() < expiresAtMs) {
    await sleep(pollingIntervalSeconds * 1000);

    try {
      const { data: tokenResponse, error: tokenError } =
        await authClient.device.token({
          client_id: cliDeviceClientId,
          device_code: codeResponse.device_code,
          grant_type: "urn:ietf:params:oauth:grant-type:device_code",
        });

      if (tokenError?.error === "authorization_pending") {
        continue;
      }

      if (tokenError?.error === "slow_down") {
        pollingIntervalSeconds += 5;
        continue;
      }

      if (tokenError) {
        if (tokenError.error === "expired_token") {
          throw new Error("Device code expired before approval completed.");
        }

        if (tokenError.error === "access_denied") {
          throw new Error("Device approval was denied.");
        }

        throw new Error(tokenError.error_description ?? tokenError.error);
      }

      if (!tokenResponse?.access_token) {
        throw new Error(
          "Missing access token in device authorization response.",
        );
      }

      await writeCliConfig({
        ...config,
        baseUrl,
        sessionExpiresAt: new Date(
          Date.now() + tokenResponse.expires_in * 1000,
        ).toISOString(),
        sessionToken: tokenResponse.access_token,
      });

      console.info("Signed in.");

      const projectsResponse = await apiRequest<CliProjectsResponse>(
        baseUrl,
        "/api/cli/device/projects",
        {
          accessToken: tokenResponse.access_token,
        },
      );

      await writeCliConfig({
        ...config,
        baseUrl,
        sessionExpiresAt: new Date(
          Date.now() + tokenResponse.expires_in * 1000,
        ).toISOString(),
        sessionToken: tokenResponse.access_token,
      });

      if (projectsResponse.projects.length === 0) {
        console.info("No projects found for this organization yet.");
        return;
      }

      console.info("Projects:");

      for (const project of projectsResponse.projects) {
        console.info(`- ${project.slug} (${project.id})`);
      }

      return;
    } catch (error) {
      if (!(error instanceof CliApiError)) {
        throw error;
      }

      const payload = error.payload as { error?: string } | null;

      throw new Error(payload?.error ?? error.message);
    }
  }

  throw new Error("Timed out waiting for device approval.");
};
