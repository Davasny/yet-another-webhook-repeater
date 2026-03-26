"use client";

import { useEffect, useRef, useState } from "react";
import {
  isProjectRealtimeEvent,
  type ProjectRealtimeEvent,
  projectRealtimeEventTypes,
  realtimeConnectionTimeoutMs,
} from "@/features/realtime/types";
import {
  getStatusAfterConnectionTimeout,
  getStatusAfterReadyStateCheck,
  getStatusAfterRealtimeMessage,
  type ProjectRealtimeStatus,
} from "./project-realtime-status";

export type { ProjectRealtimeStatus };

type UseProjectRealtimeStreamOptions = {
  enabled?: boolean;
  onEvent?: (event: ProjectRealtimeEvent) => void;
  projectId: string;
};

const buildProjectRealtimeUrl = (projectId: string) => {
  const searchParams = new URLSearchParams({ projectId });

  return `/api/realtime/events?${searchParams.toString()}`;
};

const eventSourceReadyStateCheckIntervalMs = 250;

export const useProjectRealtimeStream = ({
  enabled = true,
  onEvent,
  projectId,
}: UseProjectRealtimeStreamOptions) => {
  const onEventRef = useRef(onEvent);
  const [status, setStatus] = useState<ProjectRealtimeStatus>(
    enabled ? "connecting" : "closed",
  );

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (!enabled) {
      setStatus("closed");
      return;
    }

    const eventSource = new EventSource(buildProjectRealtimeUrl(projectId));
    let connectionTimeoutId: ReturnType<typeof setTimeout> | null = null;
    let readyStateCheckIntervalId: ReturnType<typeof setInterval> | null = null;

    const clearConnectionTimeout = () => {
      if (!connectionTimeoutId) {
        return;
      }

      clearTimeout(connectionTimeoutId);
      connectionTimeoutId = null;
    };

    const clearReadyStateCheck = () => {
      if (!readyStateCheckIntervalId) {
        return;
      }

      clearInterval(readyStateCheckIntervalId);
      readyStateCheckIntervalId = null;
    };

    setStatus("connecting");
    connectionTimeoutId = setTimeout(() => {
      setStatus((currentStatus) =>
        getStatusAfterConnectionTimeout(currentStatus),
      );
    }, realtimeConnectionTimeoutMs);

    readyStateCheckIntervalId = setInterval(() => {
      const isEventSourceOpen = eventSource.readyState === EventSource.OPEN;

      if (isEventSourceOpen) {
        clearConnectionTimeout();
        clearReadyStateCheck();
        setStatus((currentStatus) =>
          getStatusAfterReadyStateCheck(currentStatus, true),
        );
      } else if (eventSource.readyState === EventSource.CLOSED) {
        clearReadyStateCheck();
      }
    }, eventSourceReadyStateCheckIntervalMs);

    eventSource.onopen = () => {
      clearConnectionTimeout();
      clearReadyStateCheck();
      setStatus("open");
    };

    eventSource.onerror = () => {
      setStatus("reconnecting");
    };

    const removeListeners = projectRealtimeEventTypes.map((eventType) => {
      const listener = (message: Event) => {
        if (!(message instanceof MessageEvent)) {
          return;
        }

        let payload: unknown;

        try {
          payload = JSON.parse(message.data) as unknown;
        } catch {
          return;
        }

        if (
          !isProjectRealtimeEvent(payload) ||
          payload.projectId !== projectId
        ) {
          return;
        }

        clearConnectionTimeout();
        setStatus((currentStatus) =>
          getStatusAfterRealtimeMessage(currentStatus),
        );

        onEventRef.current?.(payload);
      };

      eventSource.addEventListener(eventType, listener);

      return () => {
        eventSource.removeEventListener(eventType, listener);
      };
    });

    return () => {
      for (const removeListener of removeListeners) {
        removeListener();
      }

      clearConnectionTimeout();
      clearReadyStateCheck();
      eventSource.close();
      setStatus("closed");
    };
  }, [enabled, projectId]);

  return status;
};
