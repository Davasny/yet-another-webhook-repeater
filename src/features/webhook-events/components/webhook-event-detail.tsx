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
import { InfoTile } from "@/components/ui/info-tile/info-tile";
import { InfoTileLabel } from "@/components/ui/info-tile/info-tile-label";
import { InfoTileValue } from "@/components/ui/info-tile/info-tile-value";
import { RealtimeStatusPill } from "@/features/realtime/components/realtime-status-pill";
import { useProjectRealtimeStream } from "@/features/realtime/hooks/use-project-realtime-stream";
import { ReplayEventPanel } from "@/features/replay/components/replay-event-panel";
import { EventHeadersViewer } from "@/features/webhook-events/components/event-headers-viewer";
import { EventPayloadViewer } from "@/features/webhook-events/components/event-payload-viewer";
import { WebhookEventDeliveriesPanel } from "@/features/webhook-events/components/webhook-event-deliveries-panel";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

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
            <InfoTile className="bg-background/50">
              <InfoTileLabel>Content type</InfoTileLabel>
              <InfoTileValue>
                {event.data.contentType ?? "unknown content type"}
              </InfoTileValue>
            </InfoTile>
            <InfoTile className="bg-background/50">
              <InfoTileLabel>Body size</InfoTileLabel>
              <InfoTileValue>{event.data.bodySizeBytes} bytes</InfoTileValue>
            </InfoTile>
            <InfoTile className="bg-background/50">
              <InfoTileLabel>User agent</InfoTileLabel>
              <InfoTileValue>
                {event.data.userAgent ?? "unknown user agent"}
              </InfoTileValue>
            </InfoTile>
            <InfoTile className="bg-background/50">
              <InfoTileLabel>Source IP</InfoTileLabel>
              <InfoTileValue>
                {event.data.sourceIp ?? "unknown source ip"}
              </InfoTileValue>
            </InfoTile>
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
