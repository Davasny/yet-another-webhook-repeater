"use client";

import type { ProjectRealtimeStatus } from "@/features/realtime/hooks/use-project-realtime-stream";

const statusLabelByState: Record<ProjectRealtimeStatus, string> = {
  closed: "Live updates off",
  connecting: "Live connecting",
  open: "Live connected",
  reconnecting: "Live reconnecting",
};

const statusToneByState: Record<ProjectRealtimeStatus, string> = {
  closed: "muted",
  connecting: "muted",
  open: "success",
  reconnecting: "muted",
};

export const RealtimeStatusPill = ({
  status,
}: {
  status: ProjectRealtimeStatus;
}) => {
  return (
    <span className={`status-pill status-${statusToneByState[status]}`}>
      {statusLabelByState[status]}
    </span>
  );
};
