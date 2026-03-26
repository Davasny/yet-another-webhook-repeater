"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { WebhookEventDeliveriesPanel } from "@/features/webhook-events/components/WebhookEventDeliveriesPanel";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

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
  const favoriteEvent = useMutation(
    trpc.webhookEvents.favorite.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: eventQueryOptions.queryKey,
        });
      },
    }),
  );
  const unfavoriteEvent = useMutation(
    trpc.webhookEvents.unfavorite.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: eventQueryOptions.queryKey,
        });
      },
    }),
  );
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

  const isFavoriteMutationPending =
    favoriteEvent.isPending || unfavoriteEvent.isPending;

  const handleFavoriteToggle = async () => {
    if (event.data.isFavorited) {
      await unfavoriteEvent.mutateAsync({
        eventId,
        projectId,
      });

      return;
    }

    await favoriteEvent.mutateAsync({
      eventId,
      projectId,
    });
  };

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
            <div className="flex items-center gap-2">
              <Button
                disabled={isFavoriteMutationPending}
                onClick={() => {
                  void handleFavoriteToggle();
                }}
                size="sm"
                type="button"
                variant={event.data.isFavorited ? "default" : "outline"}
              >
                <Star
                  className="size-3.5"
                  fill={event.data.isFavorited ? "currentColor" : "none"}
                />
                {event.data.isFavorited ? "Favorited" : "Favorite"}
              </Button>
              <RealtimeStatusPill status={realtimeStatus} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-border/70 bg-background/50 p-4 text-sm text-muted-foreground">
              Content type
              <p className="mt-2 text-foreground">
                {event.data.contentType ?? "unknown content type"}
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/50 p-4 text-sm text-muted-foreground">
              Body size
              <p className="mt-2 text-foreground">
                {event.data.bodySizeBytes} bytes
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/50 p-4 text-sm text-muted-foreground">
              User agent
              <p className="mt-2 text-foreground">
                {event.data.userAgent ?? "unknown user agent"}
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/50 p-4 text-sm text-muted-foreground">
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
        <CardContent className="flex flex-col gap-3">
          <WebhookEventDeliveriesPanel deliveries={event.data.deliveries} />
        </CardContent>
      </Card>
    </div>
  );
};
