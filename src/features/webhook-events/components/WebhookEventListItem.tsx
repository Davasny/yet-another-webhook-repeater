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
    <Card className="border-border bg-background">
      <CardContent className="flex flex-col gap-3 pt-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{method}</Badge>
            <span className="font-mono text-sm text-foreground">{path}</span>
          </div>
          <span className="text-xs text-muted-foreground shrink-0">
            {receivedAt.toLocaleString()}
          </span>
        </div>
        <pre className="m-0 overflow-x-auto rounded-md border border-border bg-muted/30 p-3 text-xs leading-5 text-foreground font-mono">
          {bodyPreview || "<empty body>"}
        </pre>
        <div className="flex justify-end">
          <Button asChild size="sm" variant="outline">
            <Link href={`/dashboard/projects/${projectId}/events/${eventId}`}>
              Inspect
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
