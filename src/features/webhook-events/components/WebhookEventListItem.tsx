"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type WebhookEventListItemProps = {
  bodyPreview: string;
  contentType: string | null;
  eventId: string;
  method: string;
  path: string;
  projectId: string;
  receivedAt: Date;
};

export const WebhookEventListItem = ({
  bodyPreview,
  contentType,
  eventId,
  method,
  path,
  projectId,
  receivedAt,
}: WebhookEventListItemProps) => {
  return (
    <Card className="border-border/70 bg-background/40">
      <CardContent className="flex flex-col gap-4 pt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{method}</Badge>
              <strong className="text-base text-foreground">{path}</strong>
            </div>
            <span className="text-sm text-muted-foreground">
              {contentType ?? "unknown content type"}
            </span>
          </div>
          <span className="text-sm text-muted-foreground">
            {receivedAt.toLocaleString()}
          </span>
        </div>
        <pre className="m-0 overflow-x-auto rounded-[1.25rem] border border-border/70 bg-background/70 p-4 text-sm leading-6 text-foreground">
          {bodyPreview || "<empty body>"}
        </pre>
        <div className="flex justify-end">
          <Button asChild variant="outline">
            <Link href={`/dashboard/projects/${projectId}/events/${eventId}`}>
              Inspect event
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
