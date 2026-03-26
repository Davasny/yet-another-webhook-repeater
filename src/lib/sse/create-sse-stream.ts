import { formatSseFrame } from "@/lib/sse/format-sse-frame";

const encoder = new TextEncoder();

export const SSE_RESPONSE_HEADERS = {
  "cache-control": "no-cache, no-transform",
  connection: "keep-alive",
  "content-type": "text/event-stream; charset=utf-8",
  "x-accel-buffering": "no",
} as const;

type SseEvent = {
  data: unknown;
  event: string;
  id: string;
  retry?: number;
};

type CreateSseStreamOptions = {
  heartbeatIntervalMs: number;
  onClose?: () => void;
  signal?: AbortSignal;
};

export const createSseStream = ({
  heartbeatIntervalMs,
  onClose,
  signal,
}: CreateSseStreamOptions) => {
  const stream = new TransformStream<Uint8Array, Uint8Array>();
  const writer = stream.writable.getWriter();

  let closed = false;
  let writeChain = Promise.resolve();

  const close = () => {
    if (closed) {
      return;
    }

    closed = true;
    clearInterval(heartbeatHandle);
    signal?.removeEventListener("abort", close);
    onClose?.();

    writeChain = writeChain.finally(async () => {
      await writer.close().catch(() => undefined);
    });
  };

  const queueWrite = async (frame: string) => {
    if (closed) {
      return;
    }

    writeChain = writeChain.then(async () => {
      if (closed) {
        return;
      }

      await writer.write(encoder.encode(frame));
    });

    await writeChain.catch(() => {
      close();
    });
  };

  const sendEvent = async ({ data, event, id, retry }: SseEvent) => {
    await queueWrite(
      formatSseFrame({
        data: JSON.stringify(data),
        event,
        id,
        retry,
      }),
    );
  };

  const sendComment = async (comment: string) => {
    await queueWrite(formatSseFrame({ comment }));
  };

  const heartbeatHandle = setInterval(() => {
    void sendComment("heartbeat");
  }, heartbeatIntervalMs);

  signal?.addEventListener("abort", close);

  return {
    close,
    response: new Response(stream.readable, {
      headers: SSE_RESPONSE_HEADERS,
      status: 200,
    }),
    sendComment,
    sendEvent,
  };
};
