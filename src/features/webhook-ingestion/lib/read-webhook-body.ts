import { HonoRouteError } from "@/lib/hono/route-error";

const createPayloadTooLargeError = () => {
  return new HonoRouteError({
    message: "Payload too large.",
    status: 413,
  });
};

export const readWebhookBody = async ({
  maxPayloadBytes,
  request,
}: {
  maxPayloadBytes: number;
  request: Request;
}) => {
  const contentLengthHeader = request.headers.get("content-length");
  const contentLength = contentLengthHeader
    ? Number.parseInt(contentLengthHeader, 10)
    : Number.NaN;

  if (Number.isFinite(contentLength) && contentLength > maxPayloadBytes) {
    throw createPayloadTooLargeError();
  }

  if (!request.body) {
    return new Uint8Array(0);
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      if (!value) {
        continue;
      }

      totalBytes += value.byteLength;

      if (totalBytes > maxPayloadBytes) {
        await reader.cancel().catch(() => undefined);
        throw createPayloadTooLargeError();
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return body;
};
