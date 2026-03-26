import { getRequestOrganizationAccess } from "@/features/auth/lib/get-request-organization-access";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";
import {
  createStreamConnectedRealtimeEvent,
  registerProjectRealtimeConnection,
  subscribeToProjectRealtime,
} from "@/features/realtime/lib/project-realtime-broker";
import {
  realtimeHeartbeatIntervalMs,
  realtimeRetryMs,
} from "@/features/realtime/types";
import { createSseStream } from "@/lib/sse/create-sse-stream";

const createJsonResponse = (body: Record<string, string>, status: number) => {
  return Response.json(body, { status });
};

export const handleProjectRealtimeRequest = async (request: Request) => {
  const url = new URL(request.url);
  const projectId = url.searchParams.get("projectId");
  const source = url.searchParams.get("source") === "cli" ? "cli" : "web";
  const forwardToParam = url.searchParams.get("forwardTo");
  const forwardTo = source === "cli" && forwardToParam ? forwardToParam : null;

  if (!projectId) {
    return createJsonResponse({ message: "Project id is required." }, 400);
  }

  const access = await getRequestOrganizationAccess(request.headers);

  if (!access) {
    return createJsonResponse({ message: "Unauthorized." }, 401);
  }

  const organizationId = access.organization?.id;

  if (!organizationId) {
    return createJsonResponse(
      { message: "No organization context is available for this request." },
      400,
    );
  }

  const project = await getProjectById(projectId, organizationId);

  if (!project) {
    return createJsonResponse({ message: "Project not found." }, 404);
  }

  const stream = createSseStream({
    heartbeatIntervalMs: realtimeHeartbeatIntervalMs,
    signal: request.signal,
  });
  const resumedFromEventId = request.headers.get("last-event-id");
  const connectedEvent = createStreamConnectedRealtimeEvent({
    heartbeatIntervalMs: realtimeHeartbeatIntervalMs,
    projectId: project.id,
    resumedFromEventId,
    retryMs: realtimeRetryMs,
  });

  await stream.sendEvent({
    data: connectedEvent,
    event: "stream.connected",
    id: connectedEvent.id,
    retry: realtimeRetryMs,
  });

  const unsubscribe = subscribeToProjectRealtime({
    listener: (event) => {
      void stream.sendEvent({
        data: event,
        event: event.type,
        id: event.id,
        retry: realtimeRetryMs,
      });
    },
    projectId: project.id,
  });
  const unregisterConnection = registerProjectRealtimeConnection({
    forwardTo,
    projectId: project.id,
    source,
  });

  request.signal.addEventListener(
    "abort",
    () => {
      unsubscribe();
      unregisterConnection();
      stream.close();
    },
    { once: true },
  );

  return stream.response;
};
