"use client";

import { useEffect, useRef, useState } from "react";

import {
  isProjectRealtimeEvent,
  type ProjectRealtimeEvent,
  projectRealtimeEventTypes,
} from "@/features/realtime/types";

export type ProjectRealtimeStatus =
  | "closed"
  | "connecting"
  | "open"
  | "reconnecting";

type UseProjectRealtimeStreamOptions = {
  enabled?: boolean;
  onEvent?: (event: ProjectRealtimeEvent) => void;
  projectId: string;
};

const buildProjectRealtimeUrl = (projectId: string) => {
  const searchParams = new URLSearchParams({ projectId });

  return `/api/realtime/events?${searchParams.toString()}`;
};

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

    setStatus("connecting");

    eventSource.onopen = () => {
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

        const payload = JSON.parse(message.data) as unknown;

        if (
          !isProjectRealtimeEvent(payload) ||
          payload.projectId !== projectId
        ) {
          return;
        }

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

      eventSource.close();
      setStatus("closed");
    };
  }, [enabled, projectId]);

  return status;
};
