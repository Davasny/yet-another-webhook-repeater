const sensitiveQueryParamPattern =
  /(auth|key|password|secret|signature|sig|token)/i;

export const sanitizeDeliveryTargetUrl = (value: string) => {
  try {
    const url = new URL(value);

    if (url.username) {
      url.username = "[redacted]";
    }

    if (url.password) {
      url.password = "[redacted]";
    }

    for (const key of url.searchParams.keys()) {
      if (sensitiveQueryParamPattern.test(key)) {
        url.searchParams.set(key, "[redacted]");
      }
    }

    return url.toString();
  } catch {
    return "[invalid-url]";
  }
};
