"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Star } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

type WebhookEventListItemProps = {
  bodyPreview: string;
  contentType: string | null;
  eventId: string;
  isFavorited: boolean;
  method: string;
  path: string;
  projectId: string;
  receivedAt: Date;
};

export const WebhookEventListItem = ({
  bodyPreview,
  contentType,
  eventId,
  isFavorited,
  method,
  path,
  projectId,
  receivedAt,
}: WebhookEventListItemProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const favoriteEvent = useMutation(
    trpc.webhookEvents.favorite.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );
  const unfavoriteEvent = useMutation(
    trpc.webhookEvents.unfavorite.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );

  const isMutating = favoriteEvent.isPending || unfavoriteEvent.isPending;

  const handleFavoriteToggle = async () => {
    if (isFavorited) {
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
    <Card className="border-border bg-background">
      <CardContent className="flex flex-col gap-3 pt-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{method}</Badge>
            <span className="font-mono text-sm text-foreground">{path}</span>
            {contentType ? (
              <Badge variant="outline">{contentType}</Badge>
            ) : null}
          </div>
          <span className="text-xs text-muted-foreground shrink-0">
            {receivedAt.toLocaleString()}
          </span>
        </div>
        <pre className="m-0 overflow-x-auto rounded-md border border-border bg-muted/30 p-3 text-xs leading-5 text-foreground font-mono">
          {bodyPreview || "<empty body>"}
        </pre>
        <div className="flex justify-end gap-2">
          <Button
            disabled={isMutating}
            onClick={() => {
              void handleFavoriteToggle();
            }}
            size="sm"
            type="button"
            variant={isFavorited ? "default" : "outline"}
          >
            <Star
              className="size-3.5"
              fill={isFavorited ? "currentColor" : "none"}
            />
            {isFavorited ? "Favorited" : "Favorite"}
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`/projects/${projectId}/events/${eventId}`}>
              Inspect
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
