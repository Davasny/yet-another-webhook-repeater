import { env } from "@/lib/config/env";

export const deliveryMaxAttempts = env.DELIVERY_MAX_ATTEMPTS;
export const deliveryRetryBackoffMs = env.DELIVERY_RETRY_BACKOFF_MS;
export const deliveryTimeoutMs = env.DELIVERY_TIMEOUT_MS;

export const getDeliveryRetryDelayMs = (attemptNumber: number) => {
  return deliveryRetryBackoffMs * 2 ** Math.max(attemptNumber - 2, 0);
};

export const shouldRetryDelivery = ({
  attemptNumber,
  responseStatus,
}: {
  attemptNumber: number;
  responseStatus: number | null;
}) => {
  if (attemptNumber >= deliveryMaxAttempts) {
    return false;
  }

  if (responseStatus === null) {
    return true;
  }

  return (
    responseStatus === 408 || responseStatus === 429 || responseStatus >= 500
  );
};
