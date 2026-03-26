import { uuidv7 } from "uuidv7";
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
  const connectionId = uuidv7();
  const url = new URL(request.url);
  const projectId = url.searchParams.get("projectId");
  const source = url.searchParams.get("source") === "cli" ? "cli" : "web";
  const forwardToParam = url.searchParams.get("forwardTo");
  const forwardTo = source === "cli" && forwardToParam ? forwardToParam : null;
  const logContext = {
    connectionId,
    projectId,
    source,
  };

  console.debug("[realtime:sse] request received", logContext);

  if (!projectId) {
    console.debug(
      "[realtime:sse] request rejected: missing projectId",
      logContext,
    );
    return createJsonResponse({ message: "Project id is required." }, 400);
  }

  const access = await getRequestOrganizationAccess(request.headers);
  console.debug("[realtime:sse] auth resolved", {
    ...logContext,
    organizationId: access?.organization?.id ?? null,
  });

  if (!access) {
    console.debug("[realtime:sse] request rejected: unauthorized", logContext);
    return createJsonResponse({ message: "Unauthorized." }, 401);
  }

  const organizationId = access.organization?.id;

  if (!organizationId) {
    console.debug(
      "[realtime:sse] request rejected: missing organization context",
      logContext,
    );
    return createJsonResponse(
      { message: "No organization context is available for this request." },
      400,
    );
  }

  const project = await getProjectById(projectId, organizationId);
  console.debug("[realtime:sse] project resolved", {
    ...logContext,
    resolvedProjectId: project?.id ?? null,
  });

  if (!project) {
    console.debug(
      "[realtime:sse] request rejected: project not found",
      logContext,
    );
    return createJsonResponse({ message: "Project not found." }, 404);
  }

  let cleanedUp = false;
  let stream: ReturnType<typeof createSseStream> | null = null;
  let unsubscribe = () => {};
  let unregisterConnection = () => {};

  const cleanup = () => {
    if (cleanedUp) {
      return;
    }

    cleanedUp = true;
    console.debug("[realtime:sse] abort/cleanup", {
      ...logContext,
      resolvedProjectId: project.id,
    });
    unsubscribe();
    unregisterConnection();
    stream?.close();
  };

  stream = createSseStream({
    heartbeatIntervalMs: realtimeHeartbeatIntervalMs,
    onClose: cleanup,
    signal: request.signal,
  });

  const resumedFromEventId = request.headers.get("last-event-id");
  const connectedEvent = createStreamConnectedRealtimeEvent({
    heartbeatIntervalMs: realtimeHeartbeatIntervalMs,
    projectId: project.id,
    resumedFromEventId,
    retryMs: realtimeRetryMs,
  });

  unsubscribe = subscribeToProjectRealtime({
    listener: (event) => {
      if (!stream) {
        return;
      }

      void stream.sendEvent({
        data: event,
        event: event.type,
        id: event.id,
        retry: realtimeRetryMs,
      });
    },
    projectId: project.id,
  });
  unregisterConnection = registerProjectRealtimeConnection({
    forwardTo,
    projectId: project.id,
    source,
  });

  console.debug("[realtime:sse] subscribe complete", {
    ...logContext,
    resolvedProjectId: project.id,
  });

  request.signal.addEventListener("abort", cleanup, { once: true });

  if (request.signal.aborted) {
    cleanup();
  }

  void stream.sendComment("connected").then(() => {
    console.debug("[realtime:sse] first event/comment sent", logContext);
  });

  void stream.sendEvent({
    data: connectedEvent,
    event: "stream.connected",
    id: connectedEvent.id,
    retry: realtimeRetryMs,
  });

  return stream.response;
};
