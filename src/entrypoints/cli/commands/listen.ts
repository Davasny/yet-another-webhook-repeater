import { hostname as getHostname } from "node:os";
import { EventSource } from "eventsource";

import {
  apiRequest,
  CliApiError,
  createCliApiUrl,
} from "@/entrypoints/cli/api-client";
import { readRequiredSessionConfig } from "@/entrypoints/cli/commands/projects";
import { writeCliConfig } from "@/entrypoints/cli/config";
import {
  isProjectRealtimeEvent,
  type ProjectRealtimeEvent,
} from "@/features/realtime/types";

type ListenOptions = {
  attempts?: string;
  forwardTo?: string;
  port?: string;
  project?: string;
};

type ResolvedProject = {
  id: string;
  name: string;
  projectKey: string;
  slug: string;
};

type CliEventResponse = {
  bodyRaw: string;
  contentType: string | null;
  headers: Record<string, string>;
  id: string;
  method: string;
  path: string;
  projectId: string;
  query: string;
  receivedAt: string;
};

type CliForwardingTargetRegistrationResponse = {
  target: {
    id: string;
    url: string;
  };
};

const filterForwardHeaders = (headers: Record<string, string>) => {
  return Object.fromEntries(
    Object.entries(headers).filter(([key]) => {
      const normalized = key.toLowerCase();

      return ![
        "accept-encoding",
        "connection",
        "content-length",
        "host",
      ].includes(normalized);
    }),
  );
};

const buildForwardUrl = (target: string, event: CliEventResponse) => {
  const baseUrl = new URL(target);
  const originalPath = `${event.path}${event.query}`;

  if (baseUrl.pathname === "/") {
    return new URL(originalPath, baseUrl).toString();
  }

  const joinedPath = `${baseUrl.pathname.replace(/\/$/, "")}${event.path}`;
  const forwardUrl = new URL(baseUrl.toString());

  forwardUrl.pathname = joinedPath;
  forwardUrl.search = event.query;

  return forwardUrl.toString();
};

const resolveProject = async (
  accessToken: string,
  baseUrl: string,
  selector: string,
) => {
  return apiRequest<ResolvedProject>(
    baseUrl,
    `/api/cli/device/projects/${encodeURIComponent(selector)}`,
    {
      accessToken,
    },
  );
};

const createEventSource = ({
  accessToken,
  baseUrl,
  forwardTarget,
  projectId,
}: {
  accessToken: string;
  baseUrl: string;
  forwardTarget: string | null;
  projectId: string;
}) => {
  const realtimeUrl = new URL(createCliApiUrl(baseUrl, "/api/realtime/events"));

  realtimeUrl.searchParams.set("source", "cli");
  realtimeUrl.searchParams.set("projectId", projectId);

  if (forwardTarget) {
    realtimeUrl.searchParams.set("forwardTo", forwardTarget);
  }

  return new EventSource(realtimeUrl, {
    fetch(input, init) {
      return fetch(input, {
        ...init,
        headers: {
          ...init.headers,
          authorization: `Bearer ${accessToken}`,
        },
      });
    },
  });
};

const registerForwardingTarget = async ({
  accessToken,
  baseUrl,
  forwardTo,
  maxAttempts,
  projectId,
}: {
  accessToken: string;
  baseUrl: string;
  forwardTo: string;
  maxAttempts: number;
  projectId: string;
}) => {
  return apiRequest<CliForwardingTargetRegistrationResponse>(
    baseUrl,
    "/api/cli/device/forwarding-targets",
    {
      accessToken,
      body: {
        deviceHostname: getHostname(),
        forwardTo,
        maxAttempts,
        projectId,
      },
      method: "POST",
    },
  );
};

const forwardEventToLocalTarget = async ({
  accessToken,
  baseUrl,
  event,
  target,
}: {
  accessToken: string;
  baseUrl: string;
  event: Extract<ProjectRealtimeEvent, { type: "project.event.created" }>;
  target: string;
}) => {
  const eventResponse = await apiRequest<CliEventResponse>(
    baseUrl,
    `/api/cli/device/events/${event.data.eventId}?projectId=${event.projectId}`,
    {
      accessToken,
    },
  );
  const forwardUrl = buildForwardUrl(target, eventResponse);

  const response = await fetch(forwardUrl, {
    body: eventResponse.bodyRaw,
    headers: filterForwardHeaders(eventResponse.headers),
    method: eventResponse.method,
  });

  console.info(
    `Forwarded ${eventResponse.method} ${eventResponse.path} -> ${forwardUrl} [${response.status}]`,
  );
};

const getForwardTarget = (options: ListenOptions) => {
  if (options.forwardTo) {
    return options.forwardTo;
  }

  if (options.port) {
    return `http://127.0.0.1:${options.port}`;
  }

  return null;
};

const parseMaxAttempts = (attempts: string | undefined) => {
  if (!attempts) {
    return 3;
  }

  const parsedAttempts = Number.parseInt(attempts, 10);

  if (
    !Number.isInteger(parsedAttempts) ||
    parsedAttempts < 1 ||
    parsedAttempts > 5
  ) {
    throw new Error(
      "Invalid --attempts value. Use an integer between 1 and 5.",
    );
  }

  return parsedAttempts;
};

export const runListenCommand = async (options: ListenOptions) => {
  const config = await readRequiredSessionConfig();
  const selector = options.project ?? config.lastProjectSelector;

  if (!selector) {
    throw new Error(
      "Missing project selector. Pass `--project <id|slug|projectKey>` or run `pnpm cli projects`.",
    );
  }

  const project = await resolveProject(
    config.sessionToken as string,
    config.baseUrl,
    selector,
  );

  await writeCliConfig({
    ...config,
    lastProjectSelector: selector,
  });

  const forwardTarget = getForwardTarget(options);
  const maxAttempts = parseMaxAttempts(options.attempts);

  console.info(`Listening to ${project.slug} (${project.id})`);

  if (forwardTarget) {
    console.info(`Forwarding live events to ${forwardTarget}`);

    const registration = await registerForwardingTarget({
      accessToken: config.sessionToken as string,
      baseUrl: config.baseUrl,
      forwardTo: forwardTarget,
      maxAttempts,
      projectId: project.id,
    });

    console.info(`Registered forwarding target ${registration.target.id}.`);
  }

  const eventSource = createEventSource({
    accessToken: config.sessionToken as string,
    baseUrl: config.baseUrl,
    forwardTarget,
    projectId: project.id,
  });

  eventSource.addEventListener("open", () => {
    console.info("Realtime stream connected.");
  });

  eventSource.addEventListener("error", (event) => {
    const error = event as Event & { code?: number; message?: string };

    if (error.code === 401) {
      console.error("CLI session was rejected. Run `pnpm cli login` again.");
      eventSource.close();
      process.exit(1);
    }

    console.error(error.message ?? "Realtime stream error.");
  });

  const handleRealtimeMessage = async (rawEvent: Event) => {
    if (!(rawEvent instanceof MessageEvent)) {
      return;
    }

    const payload = JSON.parse(rawEvent.data) as unknown;

    if (!isProjectRealtimeEvent(payload)) {
      return;
    }

    if (payload.type === "stream.connected") {
      console.info(`Stream ready. Retry ${payload.data.retryMs}ms.`);
      return;
    }

    if (payload.type === "project.delivery.updated") {
      console.info(
        `Delivery ${payload.data.deliveryId} for ${payload.data.eventId}: ${payload.data.status}`,
      );
      return;
    }

    console.info(
      `Event ${payload.data.eventId} received at ${payload.data.receivedAt}`,
    );

    if (!forwardTarget) {
      return;
    }

    try {
      await forwardEventToLocalTarget({
        accessToken: config.sessionToken as string,
        baseUrl: config.baseUrl,
        event: payload,
        target: forwardTarget,
      });
    } catch (error) {
      if (error instanceof CliApiError && error.status === 401) {
        console.error(
          "CLI session expired or was revoked. Run `pnpm cli login` again.",
        );
        eventSource.close();
        process.exit(1);
      }

      console.error(
        error instanceof Error
          ? error.message
          : "Could not forward the event locally.",
      );
    }
  };

  eventSource.addEventListener("stream.connected", handleRealtimeMessage);
  eventSource.addEventListener(
    "project.delivery.updated",
    handleRealtimeMessage,
  );
  eventSource.addEventListener("project.event.created", handleRealtimeMessage);

  await new Promise<void>((resolve) => {
    const shutdown = () => {
      eventSource.close();
      resolve();
    };

    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
  });
};
