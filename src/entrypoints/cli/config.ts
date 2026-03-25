import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

type CliLocalConfig = {
  baseUrl: string;
  deviceIdentifier: string;
  lastProjectSelector?: string;
  organizationId?: string;
  organizationName?: string;
  sessionExpiresAt?: string;
  sessionToken?: string;
};

const defaultBaseUrl = "http://localhost:3000";
const configDirPath = path.join(homedir(), ".config", "yawr");
const configFilePath = path.join(configDirPath, "cli.json");

const normalizeConfig = (value: Partial<CliLocalConfig> | null | undefined) => {
  return {
    baseUrl: value?.baseUrl ?? defaultBaseUrl,
    deviceIdentifier: value?.deviceIdentifier ?? randomUUID(),
    lastProjectSelector: value?.lastProjectSelector,
    organizationId: value?.organizationId,
    organizationName: value?.organizationName,
    sessionExpiresAt: value?.sessionExpiresAt,
    sessionToken: value?.sessionToken,
  } satisfies CliLocalConfig;
};

export const getCliConfigFilePath = () => {
  return configFilePath;
};

export const readCliConfig = async () => {
  try {
    const raw = await readFile(configFilePath, "utf8");

    return normalizeConfig(JSON.parse(raw) as Partial<CliLocalConfig>);
  } catch {
    return normalizeConfig(undefined);
  }
};

export const writeCliConfig = async (config: CliLocalConfig) => {
  await mkdir(configDirPath, { recursive: true });
  await writeFile(configFilePath, JSON.stringify(config, null, 2));

  return config;
};

export const clearCliSession = async () => {
  const config = await readCliConfig();

  return writeCliConfig({
    ...config,
    organizationId: undefined,
    organizationName: undefined,
    sessionExpiresAt: undefined,
    sessionToken: undefined,
  });
};
