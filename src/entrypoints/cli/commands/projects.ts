import { apiRequest } from "@/entrypoints/cli/api-client";
import { clearCliSession, readCliConfig } from "@/entrypoints/cli/config";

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

const getRequiredSessionConfig = async () => {
  const config = await readCliConfig();

  if (!config.sessionToken || !config.sessionExpiresAt) {
    throw new Error("Not signed in. Run `pnpm cli login` first.");
  }

  if (new Date(config.sessionExpiresAt).getTime() <= Date.now()) {
    await clearCliSession();
    throw new Error("Saved CLI session expired. Run `pnpm cli login` again.");
  }

  return config;
};

export const readRequiredSessionConfig =
  getRequiredSessionConfig as () => Promise<{
    baseUrl: string;
    deviceIdentifier: string;
    lastProjectSelector?: string;
    organizationId?: string;
    organizationName?: string;
    sessionExpiresAt: string;
    sessionToken: string;
  }>;

export const runProjectsCommand = async () => {
  const config = await getRequiredSessionConfig();
  const response = await apiRequest<CliProjectsResponse>(
    config.baseUrl,
    "/api/cli/device/projects",
    {
      accessToken: config.sessionToken,
    },
  );

  console.info(`${response.organization.name}:`);

  for (const project of response.projects) {
    console.info(`- ${project.slug} (${project.id}) key=${project.projectKey}`);
  }
};
