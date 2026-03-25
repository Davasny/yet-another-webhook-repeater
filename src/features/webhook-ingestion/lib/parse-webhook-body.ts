export const parseWebhookBody = (
  bodyRaw: string,
  contentType: string | null,
) => {
  if (!contentType?.includes("application/json")) {
    return null;
  }

  if (bodyRaw.length === 0) {
    return null;
  }

  try {
    return JSON.parse(bodyRaw) as unknown;
  } catch {
    return null;
  }
};
