export type ProjectRealtimeStatus =
  | "closed"
  | "connecting"
  | "open"
  | "reconnecting";

export const getStatusAfterRealtimeMessage = (
  currentStatus: ProjectRealtimeStatus,
): ProjectRealtimeStatus => {
  if (currentStatus === "connecting" || currentStatus === "reconnecting") {
    return "open";
  }

  return currentStatus;
};

export const getStatusAfterConnectionTimeout = (
  currentStatus: ProjectRealtimeStatus,
): ProjectRealtimeStatus => {
  if (currentStatus === "connecting") {
    return "reconnecting";
  }

  return currentStatus;
};

export const getStatusAfterReadyStateCheck = (
  currentStatus: ProjectRealtimeStatus,
  isEventSourceOpen: boolean,
): ProjectRealtimeStatus => {
  if (
    isEventSourceOpen &&
    (currentStatus === "connecting" || currentStatus === "reconnecting")
  ) {
    return "open";
  }

  return currentStatus;
};
