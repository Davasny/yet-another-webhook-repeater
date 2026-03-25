"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";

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
    projectId,
    page,
    pageSize: 20,
  });
  const eventList = useQuery(listQueryOptions);
  const realtimeStatus = useProjectRealtimeStream({
    onEvent: useCallback(
      (event) => {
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
      [listQueryOptions.queryKey, queryClient],
    ),
    projectId,
  });

  if (!eventList.data) {
    return <p>Loading events...</p>;
  }

  const totalPages = Math.max(
    1,
    Math.ceil(eventList.data.totalCount / eventList.data.pageSize),
  );

  return (
    <div className="stack-lg">
      {eventList.data.events.length === 0 ? (
        <div className="card stack">
          <div className="row-between wrap-gap">
            <h2>Events</h2>
            <RealtimeStatusPill status={realtimeStatus} />
          </div>
          <p>No webhook events captured yet.</p>
        </div>
      ) : (
        <div className="stack-sm">
          <div className="row-between wrap-gap">
            <h2>Events</h2>
            <RealtimeStatusPill status={realtimeStatus} />
          </div>
          {eventList.data.events.map((event) => {
            return (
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
            );
          })}
        </div>
      )}
      <div className="row-between wrap-gap">
        <button
          className="button button-secondary"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          type="button"
        >
          Previous page
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          className="button button-secondary"
          disabled={page >= totalPages}
          onClick={() => setPage(page + 1)}
          type="button"
        >
          Next page
        </button>
      </div>
    </div>
  );
};
