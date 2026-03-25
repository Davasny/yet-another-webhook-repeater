import { env } from "@/lib/config/env";

export const getProjectIngestUrl = (projectKey: string) => {
  return `${env.NEXT_PUBLIC_APP_URL}/api/ingest/${projectKey}`;
};
