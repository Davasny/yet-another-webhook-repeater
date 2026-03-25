import {
  ingestRequiresSigningSecret,
  ingestSigningSecretHeader,
} from "@/features/webhook-ingestion/lib/constants";
import { HonoRouteError } from "@/lib/hono/route-error";

export const validateProjectSigningSecret = ({
  headers,
  signingSecret,
}: {
  headers: Headers;
  signingSecret: string;
}) => {
  if (!ingestRequiresSigningSecret) {
    return;
  }

  const providedSecret = headers.get(ingestSigningSecretHeader)?.trim();

  if (!providedSecret || providedSecret !== signingSecret) {
    throw new HonoRouteError({
      message: "Invalid signing secret.",
      status: 401,
    });
  }
};
