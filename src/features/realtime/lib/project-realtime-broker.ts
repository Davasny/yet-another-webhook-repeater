import { uuidv7 } from "uuidv7";

import type {
  ProjectDeliveryUpdatedRealtimeEvent,
  ProjectEventCreatedRealtimeEvent,
  ProjectRealtimeEvent,
  StreamConnectedRealtimeEvent,
} from "@/features/realtime/types";

type ProjectRealtimeListener = (event: ProjectRealtimeEvent) => void;

type ProjectRealtimeBrokerState = {
  listenersByProjectId: Map<string, Set<ProjectRealtimeListener>>;
};

const globalForProjectRealtime = globalThis as typeof globalThis & {
  __yawrProjectRealtimeBroker?: ProjectRealtimeBrokerState;
};

const broker = globalForProjectRealtime.__yawrProjectRealtimeBroker ?? {
  listenersByProjectId: new Map<string, Set<ProjectRealtimeListener>>(),
};

globalForProjectRealtime.__yawrProjectRealtimeBroker = broker;

const publishProjectRealtimeEvent = (event: ProjectRealtimeEvent) => {
  const listeners = broker.listenersByProjectId.get(event.projectId);

  if (!listeners) {
    return event;
  }

  for (const listener of listeners) {
    listener(event);
  }

  return event;
};

export const subscribeToProjectRealtime = ({
  listener,
  projectId,
}: {
  listener: ProjectRealtimeListener;
  projectId: string;
}) => {
  const listeners = broker.listenersByProjectId.get(projectId) ?? new Set();

  listeners.add(listener);
  broker.listenersByProjectId.set(projectId, listeners);

  return () => {
    const activeListeners = broker.listenersByProjectId.get(projectId);

    if (!activeListeners) {
      return;
    }

    activeListeners.delete(listener);

    if (activeListeners.size === 0) {
      broker.listenersByProjectId.delete(projectId);
    }
  };
};

export const createStreamConnectedRealtimeEvent = ({
  heartbeatIntervalMs,
  projectId,
  resumedFromEventId,
  retryMs,
}: {
  heartbeatIntervalMs: number;
  projectId: string;
  resumedFromEventId: string | null;
  retryMs: number;
}): StreamConnectedRealtimeEvent => {
  return {
    data: {
      heartbeatIntervalMs,
      resumedFromEventId,
      retryMs,
    },
    id: uuidv7(),
    occurredAt: new Date().toISOString(),
    projectId,
    type: "stream.connected",
  };
};

export const publishProjectEventCreated = ({
  eventId,
  projectId,
  receivedAt,
}: {
  eventId: string;
  projectId: string;
  receivedAt: Date;
}): ProjectEventCreatedRealtimeEvent => {
  const event: ProjectEventCreatedRealtimeEvent = {
    data: {
      eventId,
      receivedAt: receivedAt.toISOString(),
    },
    id: uuidv7(),
    occurredAt: new Date().toISOString(),
    projectId,
    type: "project.event.created",
  };

  publishProjectRealtimeEvent(event);

  return event;
};

export const publishProjectDeliveryUpdated = ({
  deliveryId,
  eventId,
  projectId,
  source,
  status,
  updatedAt,
}: {
  deliveryId: string;
  eventId: string;
  projectId: string;
  source: ProjectDeliveryUpdatedRealtimeEvent["data"]["source"];
  status: ProjectDeliveryUpdatedRealtimeEvent["data"]["status"];
  updatedAt: Date;
}): ProjectDeliveryUpdatedRealtimeEvent => {
  const event: ProjectDeliveryUpdatedRealtimeEvent = {
    data: {
      deliveryId,
      eventId,
      source,
      status,
      updatedAt: updatedAt.toISOString(),
    },
    id: uuidv7(),
    occurredAt: new Date().toISOString(),
    projectId,
    type: "project.delivery.updated",
  };

  publishProjectRealtimeEvent(event);

  return event;
};
