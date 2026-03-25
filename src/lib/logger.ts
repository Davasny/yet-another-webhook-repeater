import pino from "pino";

import { env } from "@/lib/config/env";

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "headers.authorization",
      "headers.cookie",
      "authorization",
      "cookie",
      "password",
      "secret",
      "token",
      "accessToken",
      "deviceCode",
      "signingSecret",
      "userCode",
    ],
    censor: "[redacted]",
  },
});
