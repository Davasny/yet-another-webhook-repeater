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
  const [page, setPage] = useState(1);
  const listQueryOptions = trpc.webhookEvents.list.queryOptions({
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
    <div className="flex flex-col gap-6">
      <Card className="border-primary/15 bg-primary/5">
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2">
              <CardTitle>Captured events</CardTitle>
              <CardDescription>
                Live traffic appears here as requests land on this project.
              </CardDescription>
            </div>
            <RealtimeStatusPill status={realtimeStatus} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">
            {eventList.data.totalCount} total captured event
            {eventList.data.totalCount === 1 ? "" : "s"}
          </div>
        </CardContent>
      </Card>

      {eventList.data.events.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="rounded-[1.5rem] border border-dashed border-border/80 bg-background/40 p-6 text-sm text-muted-foreground">
              No webhook events captured yet.
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {eventList.data.events.map((event) => (
            <WebhookEventListItem
              bodyPreview={event.bodyPreview}
              contentType={event.contentType}
              eventId={event.id}
              key={event.id}
              method={event.method}
              path={event.path}
              projectId={projectId}
              receivedAt={event.receivedAt}
            />
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-[1.5rem] border border-border/70 bg-card/80 p-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          type="button"
          variant="outline"
        >
          <ChevronLeft />
          Previous page
        </Button>
        <span className="text-sm text-muted-foreground">
          Page {page} of {totalPages}
        </span>
        <Button
          disabled={page >= totalPages}
          onClick={() => setPage(page + 1)}
          type="button"
          variant="outline"
        >
          Next page
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
};
