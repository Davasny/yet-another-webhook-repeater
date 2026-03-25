"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import { RealtimeStatusPill } from "@/features/realtime/components/RealtimeStatusPill";
import { useProjectRealtimeStream } from "@/features/realtime/hooks/use-project-realtime-stream";
import { ReplayEventPanel } from "@/features/replay/components/ReplayEventPanel";
import { EventHeadersViewer } from "@/features/webhook-events/components/EventHeadersViewer";
import { EventPayloadViewer } from "@/features/webhook-events/components/EventPayloadViewer";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

const formatResponseStatus = (status: number | null) => {
  return status === null ? "No HTTP response" : `HTTP ${status}`;
};

const formatDeliveryOrigin = (delivery: {
  replayRun: {
    actorEmail: string | null;
    actorName: string | null;
    createdAt: Date | null;
  } | null;
  source: "live" | "replay";
}) => {
  if (delivery.source === "live") {
    return "Live delivery from original event capture";
  }

  const actorLabel =
    delivery.replayRun?.actorName ||
    delivery.replayRun?.actorEmail ||
    "unknown user";
  const replayedAt = delivery.replayRun?.createdAt
    ? delivery.replayRun.createdAt.toLocaleString()
    : "unknown time";

  return `Replay by ${actorLabel} at ${replayedAt}`;
};

type WebhookEventDetailProps = {
  eventId: string;
  projectId: string;
};

export const WebhookEventDetail = ({
  eventId,
  projectId,
}: WebhookEventDetailProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const eventQueryOptions = trpc.webhookEvents.getById.queryOptions({
    projectId,
    eventId,
  });
  const event = useQuery(eventQueryOptions);
  const realtimeStatus = useProjectRealtimeStream({
    onEvent: useCallback(
      (realtimeEvent) => {
        if (realtimeEvent.type === "stream.connected") {
          void queryClient.invalidateQueries({
            queryKey: eventQueryOptions.queryKey,
          });

          return;
        }

        if (
          realtimeEvent.type === "project.delivery.updated" &&
          realtimeEvent.data.eventId === eventId
        ) {
          void queryClient.invalidateQueries({
            queryKey: eventQueryOptions.queryKey,
          });
        }
      },
      [eventId, eventQueryOptions.queryKey, queryClient],
    ),
    projectId,
  });

  if (!event.data) {
    return <p>Loading event...</p>;
  }

  return (
    <div className="stack-lg">
      <div className="card stack">
        <div className="row-between wrap-gap">
          <h2>Request metadata</h2>
          <RealtimeStatusPill status={realtimeStatus} />
        </div>
        <div className="stack-xs">
          <span>
            {event.data.method} {event.data.path}
            {event.data.query}
          </span>
          <span>{event.data.receivedAt.toLocaleString()}</span>
          <span>{event.data.contentType ?? "unknown content type"}</span>
          <span>{event.data.bodySizeBytes} bytes</span>
          <span>{event.data.userAgent ?? "unknown user agent"}</span>
          <span>{event.data.sourceIp ?? "unknown source ip"}</span>
        </div>
      </div>
      <div className="card stack">
        <h2>Headers</h2>
        <EventHeadersViewer headers={event.data.headers} />
      </div>
      <div className="card stack">
        <h2>Payload</h2>
        <EventPayloadViewer
          bodyParsed={event.data.bodyParsed}
          bodyRaw={event.data.bodyRaw}
        />
      </div>
      <ReplayEventPanel eventId={eventId} projectId={projectId} />
      <div className="card stack">
        <div className="stack-sm">
          <h2>Deliveries</h2>
          <p>
            Live deliveries reflect targets enabled when the event arrived.
            Manual replays create additional delivery records with their own
            attempt history.
          </p>
        </div>
        {event.data.deliveries.length === 0 ? (
          <p>No enabled forwarding targets were configured for this event.</p>
        ) : (
          <div className="stack-sm">
            {event.data.deliveries.map((delivery) => (
              <div className="card stack-sm list-divider" key={delivery.id}>
                <div className="row-between wrap-gap">
                  <div className="stack-xs">
                    <strong>{delivery.target.name}</strong>
                    <span>{delivery.target.url}</span>
                  </div>
                  <span
                    className={`status-pill status-${delivery.status === "succeeded" ? "success" : delivery.status === "failed" ? "danger" : "muted"}`}
                  >
                    {delivery.status}
                  </span>
                </div>
                <div className="stack-xs text-muted">
                  <span>{formatDeliveryOrigin(delivery)}</span>
                  <span>{formatResponseStatus(delivery.responseStatus)}</span>
                  <span>
                    Last attempt:{" "}
                    {delivery.lastAttemptedAt
                      ? delivery.lastAttemptedAt.toLocaleString()
                      : "not started"}
                  </span>
                  <span>Attempts recorded: {delivery.latestAttemptNumber}</span>
                </div>
                {delivery.failureMessage ? (
                  <pre className="code-block code-block-sm">
                    {delivery.failureMessage}
                  </pre>
                ) : null}
                {delivery.responseBody ? (
                  <pre className="code-block code-block-sm">
                    {delivery.responseBody}
                  </pre>
                ) : null}
                <div className="stack-xs">
                  <strong>Attempt history</strong>
                  {delivery.attempts.map((attempt) => (
                    <div
                      className="card stack-xs list-divider"
                      key={attempt.id}
                    >
                      <div className="row-between wrap-gap">
                        <span>
                          Attempt {attempt.attemptNumber} - {attempt.status}
                        </span>
                        <span>{attempt.finishedAt.toLocaleString()}</span>
                      </div>
                      <span className="text-muted">
                        {formatResponseStatus(attempt.responseStatus)} -{" "}
                        {attempt.durationMs} ms
                      </span>
                      {attempt.failureMessage ? (
                        <pre className="code-block code-block-sm">
                          {attempt.failureMessage}
                        </pre>
                      ) : null}
                      {attempt.responseBody ? (
                        <pre className="code-block code-block-sm">
                          {attempt.responseBody}
                        </pre>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
