import type { DeliverySource, DeliveryStatus } from "@/features/deliveries/db";

export const realtimeRetryMs = 3_000;
export const realtimeHeartbeatIntervalMs = 15_000;
export const realtimeConnectionTimeoutMs = 10_000;

export type StreamConnectedRealtimeEvent = {
  data: {
    heartbeatIntervalMs: number;
    resumedFromEventId: string | null;
    retryMs: number;
  };
  id: string;
  occurredAt: string;
  projectId: string;
  type: "stream.connected";
};

export type ProjectEventCreatedRealtimeEvent = {
  data: {
    eventId: string;
    receivedAt: string;
  };
  id: string;
  occurredAt: string;
  projectId: string;
  type: "project.event.created";
};

export type ProjectDeliveryUpdatedRealtimeEvent = {
  data: {
    deliveryId: string;
    eventId: string;
    source: DeliverySource;
    status: DeliveryStatus;
    updatedAt: string;
  };
  id: string;
  occurredAt: string;
  projectId: string;
  type: "project.delivery.updated";
};

export type ProjectRealtimeEvent =
  | StreamConnectedRealtimeEvent
  | ProjectEventCreatedRealtimeEvent
  | ProjectDeliveryUpdatedRealtimeEvent;

export const projectRealtimeEventTypes = [
  "stream.connected",
  "project.event.created",
  "project.delivery.updated",
] as const satisfies ProjectRealtimeEvent["type"][];

export const isProjectRealtimeEvent = (
  value: unknown,
): value is ProjectRealtimeEvent => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<ProjectRealtimeEvent>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.occurredAt === "string" &&
    typeof candidate.projectId === "string" &&
    typeof candidate.type === "string" &&
    projectRealtimeEventTypes.includes(candidate.type)
  );
};
