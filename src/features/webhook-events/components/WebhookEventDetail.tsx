"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    eventId,
    projectId,
  });
  const event = useQuery(eventQueryOptions);
  const realtimeStatus = useProjectRealtimeStream({
    onEvent: (realtimeEvent) => {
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
    projectId,
  });

  if (!event.data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Event detail</CardTitle>
          <CardDescription>Loading event...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="border-primary/15 bg-primary/5">
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{event.data.method}</Badge>
                <CardTitle className="text-3xl">{event.data.path}</CardTitle>
              </div>
              <CardDescription>
                {event.data.query || "No query string"} · Received at{" "}
                {event.data.receivedAt.toLocaleString()}
              </CardDescription>
            </div>
            <RealtimeStatusPill status={realtimeStatus} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[1.25rem] border border-border/70 bg-background/50 p-4 text-sm text-muted-foreground">
              Content type
              <p className="mt-2 text-foreground">
                {event.data.contentType ?? "unknown content type"}
              </p>
            </div>
            <div className="rounded-[1.25rem] border border-border/70 bg-background/50 p-4 text-sm text-muted-foreground">
              Body size
              <p className="mt-2 text-foreground">
                {event.data.bodySizeBytes} bytes
              </p>
            </div>
            <div className="rounded-[1.25rem] border border-border/70 bg-background/50 p-4 text-sm text-muted-foreground">
              User agent
              <p className="mt-2 text-foreground">
                {event.data.userAgent ?? "unknown user agent"}
              </p>
            </div>
            <div className="rounded-[1.25rem] border border-border/70 bg-background/50 p-4 text-sm text-muted-foreground">
              Source IP
              <p className="mt-2 text-foreground">
                {event.data.sourceIp ?? "unknown source ip"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Headers</CardTitle>
          </CardHeader>
          <CardContent>
            <EventHeadersViewer headers={event.data.headers} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Payload</CardTitle>
          </CardHeader>
          <CardContent>
            <EventPayloadViewer
              bodyParsed={event.data.bodyParsed}
              bodyRaw={event.data.bodyRaw}
            />
          </CardContent>
        </Card>
      </div>

      <ReplayEventPanel eventId={eventId} projectId={projectId} />

      <Card>
        <CardHeader>
          <CardTitle>Deliveries</CardTitle>
          <CardDescription>
            Live deliveries reflect targets enabled when the event arrived.
            Manual replays create additional delivery records with their own
            attempt history.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {event.data.deliveries.length === 0 ? (
            <div className="rounded-[1.5rem] border border-dashed border-border/80 bg-background/40 p-6 text-sm text-muted-foreground">
              No enabled forwarding targets were configured for this event.
            </div>
          ) : (
            event.data.deliveries.map((delivery) => (
              <Card
                className="border-border/70 bg-background/40"
                key={delivery.id}
              >
                <CardContent className="flex flex-col gap-4 pt-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-col gap-1">
                      <strong className="text-lg text-foreground">
                        {delivery.target.name}
                      </strong>
                      <span className="text-sm text-muted-foreground">
                        {delivery.target.url}
                      </span>
                    </div>
                    <Badge
                      variant={
                        delivery.status === "succeeded"
                          ? "success"
                          : delivery.status === "failed"
                            ? "destructive"
                            : "outline"
                      }
                    >
                      {delivery.status}
                    </Badge>
                  </div>

                  <div className="grid gap-3 lg:grid-cols-3">
                    <div className="rounded-[1.25rem] border border-border/70 bg-background/60 p-4 text-sm text-muted-foreground">
                      Origin
                      <p className="mt-2 text-foreground">
                        {formatDeliveryOrigin(delivery)}
                      </p>
                    </div>
                    <div className="rounded-[1.25rem] border border-border/70 bg-background/60 p-4 text-sm text-muted-foreground">
                      Response
                      <p className="mt-2 text-foreground">
                        {formatResponseStatus(delivery.responseStatus)}
                      </p>
                    </div>
                    <div className="rounded-[1.25rem] border border-border/70 bg-background/60 p-4 text-sm text-muted-foreground">
                      Attempts
                      <p className="mt-2 text-foreground">
                        {delivery.latestAttemptNumber} recorded
                      </p>
                    </div>
                  </div>

                  {delivery.failureMessage ? (
                    <pre className="m-0 overflow-x-auto rounded-[1.25rem] border border-rose-400/20 bg-rose-500/5 p-4 text-sm leading-6 text-foreground">
                      {delivery.failureMessage}
                    </pre>
                  ) : null}
                  {delivery.responseBody ? (
                    <pre className="m-0 overflow-x-auto rounded-[1.25rem] border border-border/70 bg-background/70 p-4 text-sm leading-6 text-foreground">
                      {delivery.responseBody}
                    </pre>
                  ) : null}

                  <div className="flex flex-col gap-3">
                    <strong className="text-sm uppercase tracking-[0.22em] text-muted-foreground">
                      Attempt history
                    </strong>
                    {delivery.attempts.map((attempt) => (
                      <div
                        className="rounded-[1.25rem] border border-border/70 bg-background/60 p-4"
                        key={attempt.id}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex flex-col gap-1">
                            <span className="font-medium text-foreground">
                              Attempt {attempt.attemptNumber} · {attempt.status}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {formatResponseStatus(attempt.responseStatus)} ·{" "}
                              {attempt.durationMs} ms
                            </span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {attempt.finishedAt.toLocaleString()}
                          </span>
                        </div>
                        {attempt.failureMessage ? (
                          <pre className="mt-4 m-0 overflow-x-auto rounded-[1rem] border border-rose-400/20 bg-rose-500/5 p-4 text-sm leading-6 text-foreground">
                            {attempt.failureMessage}
                          </pre>
                        ) : null}
                        {attempt.responseBody ? (
                          <pre className="mt-4 m-0 overflow-x-auto rounded-[1rem] border border-border/70 bg-background/70 p-4 text-sm leading-6 text-foreground">
                            {attempt.responseBody}
                          </pre>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};
