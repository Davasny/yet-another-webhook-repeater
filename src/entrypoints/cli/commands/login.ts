import os from "node:os";

import open from "open";

import { apiRequest, CliApiError } from "@/entrypoints/cli/api-client";
import { readCliConfig, writeCliConfig } from "@/entrypoints/cli/config";

const sleep = (durationMs: number) => {
  return new Promise((resolve) => setTimeout(resolve, durationMs));
};

type LoginOptions = {
  baseUrl?: string;
};

type CreateDeviceRequestResponse = {
  deviceCode: string;
  expiresAt: string;
  intervalSeconds: number;
  userCode: string;
  verificationUri: string;
};

type ExchangeDeviceRequestResponse = {
  accessToken: string;
  expiresAt: string;
  organization: {
    id: string;
    name: string;
  } | null;
  tokenType: string;
};

type PendingExchangeResponse = {
  error: string;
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
  const createResponse = await apiRequest<CreateDeviceRequestResponse>(
    baseUrl,
    "/api/cli/device/requests",
    {
      body: {
        deviceIdentifier: config.deviceIdentifier,
        displayName: `${os.hostname()} (${process.platform})`,
        hostname: os.hostname(),
        platform: `${process.platform}/${process.arch}`,
      },
    },
  );

  console.info(`Open: ${createResponse.verificationUri}`);
  console.info(`Code: ${createResponse.userCode}`);
  console.info(
    "Approve the request in a browser already signed in with GitHub.",
  );

  await open(createResponse.verificationUri).catch(() => undefined);

  const expiresAtMs = new Date(createResponse.expiresAt).getTime();

  while (Date.now() < expiresAtMs) {
    await sleep(createResponse.intervalSeconds * 1000);

    try {
      const tokenUrl = new URL("/api/cli/device/token", baseUrl);
      const response = await fetch(tokenUrl, {
        body: JSON.stringify({
          deviceCode: createResponse.deviceCode,
        }),
        headers: {
          "content-type": "application/json",
        },
        method: "POST",
      });
      const payload = (await response.json()) as
        | ExchangeDeviceRequestResponse
        | PendingExchangeResponse;

      if (response.status === 202) {
        continue;
      }

      if (!response.ok) {
        throw new CliApiError(
          `Request failed with status ${response.status} for ${tokenUrl.toString()}.`,
          response.status,
          payload,
        );
      }

      const exchangeResponse = payload as ExchangeDeviceRequestResponse;

      await writeCliConfig({
        ...config,
        baseUrl,
        organizationId: exchangeResponse.organization?.id,
        organizationName: exchangeResponse.organization?.name,
        sessionExpiresAt: exchangeResponse.expiresAt,
        sessionToken: exchangeResponse.accessToken,
      });

      console.info(
        `Signed in${exchangeResponse.organization ? ` to ${exchangeResponse.organization.name}` : ""}.`,
      );

      const projectsResponse = await apiRequest<CliProjectsResponse>(
        baseUrl,
        "/api/cli/device/projects",
        {
          accessToken: exchangeResponse.accessToken,
        },
      );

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

      if (payload?.error === "expired") {
        throw new Error("Device code expired before approval completed.");
      }

      if (payload?.error === "denied") {
        throw new Error("Device approval was denied.");
      }

      if (payload?.error === "consumed") {
        throw new Error("This device code was already exchanged.");
      }

      throw new Error(payload?.error ?? error.message);
    }
  }

  throw new Error("Timed out waiting for device approval.");
};
