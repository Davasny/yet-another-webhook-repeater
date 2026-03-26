"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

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
import { WebhookEventListItem } from "@/features/webhook-events/components/WebhookEventListItem";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

type WebhookEventListProps = {
  projectId: string;
};

export const WebhookEventList = ({ projectId }: WebhookEventListProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [page, setPage] = useState(1);
  const listQueryOptions = trpc.webhookEvents.list.queryOptions({
    favoritesOnly,
    page,
    pageSize: 20,
    projectId,
  });
  const eventList = useQuery(listQueryOptions);
  const realtimeStatus = useProjectRealtimeStream({
    onEvent: (event) => {
      if (
        event.type !== "stream.connected" &&
        event.type !== "project.event.created"
      ) {
        return;
      }

      void queryClient.invalidateQueries({
        queryKey: listQueryOptions.queryKey,
      });
    },
    projectId,
  });

  if (!eventList.data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Events</CardTitle>
          <CardDescription>Loading events...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const totalPages = Math.max(
    1,
    Math.ceil(eventList.data.totalCount / eventList.data.pageSize),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="font-medium text-foreground">Captured events</h3>
          <p className="text-sm text-muted-foreground">
            {eventList.data.totalCount} total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => {
              setFavoritesOnly(!favoritesOnly);
              setPage(1);
            }}
            size="sm"
            type="button"
            variant={favoritesOnly ? "default" : "outline"}
          >
            {favoritesOnly ? "Showing favorites" : "Favorites only"}
          </Button>
          <RealtimeStatusPill status={realtimeStatus} />
        </div>
      </div>

      {eventList.data.events.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-sm text-muted-foreground">
              {favoritesOnly
                ? "No favorited webhook events yet."
                : "No webhook events captured yet."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {eventList.data.events.map((event) => (
            <WebhookEventListItem
              bodyPreview={event.bodyPreview}
              contentType={event.contentType}
              eventId={event.id}
              isFavorited={event.isFavorited}
              key={event.id}
              method={event.method}
              path={event.path}
              projectId={projectId}
              receivedAt={event.receivedAt}
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-card p-3">
        <Button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          size="sm"
          type="button"
          variant="outline"
        >
          <ChevronLeft className="size-4" />
          Prev
        </Button>
        <span className="text-sm text-muted-foreground">
          {page} / {totalPages}
        </span>
        <Button
          disabled={page >= totalPages}
          onClick={() => setPage(page + 1)}
          size="sm"
          type="button"
          variant="outline"
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
};
