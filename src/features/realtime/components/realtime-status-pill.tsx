"use client";

import { Badge } from "@/components/ui/badge";
import type { ProjectRealtimeStatus } from "@/features/realtime/hooks/use-project-realtime-stream";

const statusLabelByState: Record<ProjectRealtimeStatus, string> = {
  closed: "Live updates off",
  connecting: "Live connecting",
  open: "Live connected",
  reconnecting: "Live reconnecting",
};

const statusToneByState: Record<
  ProjectRealtimeStatus,
  "outline" | "secondary" | "success"
> = {
  closed: "outline",
  connecting: "secondary",
  open: "success",
  reconnecting: "secondary",
};

export const RealtimeStatusPill = ({
  status,
}: {
  status: ProjectRealtimeStatus;
}) => {
  return (
    <Badge variant={statusToneByState[status]}>
      {statusLabelByState[status]}
    </Badge>
  );
};
