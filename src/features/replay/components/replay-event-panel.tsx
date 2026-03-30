"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DataTableHeadCell } from "@/components/ui/data-table-shell/data-table-head-cell";
import { DataTableShell } from "@/components/ui/data-table-shell/data-table-shell";
import { FormErrorMessage } from "@/components/ui/form-error-message/form-error-message";
import { ReplayEventTargetRow } from "@/features/replay/components/replay-event-target-row";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

type ReplayEventPanelProps = {
  eventId: string;
  projectId: string;
};

export const ReplayEventPanel = ({
  eventId,
  projectId,
}: ReplayEventPanelProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [latestReplay, setLatestReplay] = useState<{
    replayedAt: Date;
    targetCount: number;
  } | null>(null);
  const replay = useQuery(
    trpc.replay.listForEvent.queryOptions({
      eventId,
      projectId,
    }),
  );
  const runReplayAll = useMutation(
    trpc.replay.runSingleEvent.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );

  const eligibleTargets = replay.data?.eligibleTargets ?? [];
  const handleReplayAll = async () => {
    const result = await runReplayAll.mutateAsync({
      eventId,
      projectId,
      targetIds: eligibleTargets.map((target) => target.id),
    });

    setLatestReplay({
      replayedAt: result.replayedAt,
      targetCount: result.targetCount,
    });
  };

  const allTargetsLabel =
    eligibleTargets.length === 1 ? "Replay to all target" : "Replay to all";

  return (
    <Card className="border-border/70 bg-background/40">
      <CardHeader className="border-b border-border/70">
        <div className="flex items-center gap-2">
          <CardTitle>Replay event</CardTitle>
          <Badge variant="secondary">Manual replay</Badge>
        </div>
        <CardDescription>
          Replay sends the stored event through the delivery pipeline again and
          records fresh attempts.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 pt-5">
        {replay.isPending ? (
          <p className="text-sm text-muted-foreground">
            Loading replay targets...
          </p>
        ) : null}
        {!replay.isPending && eligibleTargets.length === 0 ? (
          <div className="rounded-md border border-dashed border-border/80 bg-background/40 p-6 text-sm text-muted-foreground">
            No enabled forwarding targets are currently eligible for replay.
          </div>
        ) : null}
        {eligibleTargets.length > 0 ? (
          <>
            <DataTableShell
              containerClassName="bg-background/60"
              minWidthClassName="min-w-[36rem]"
            >
              <thead>
                <tr className="border-b border-border/70 text-left text-muted-foreground">
                  <DataTableHeadCell className="text-left font-medium normal-case tracking-normal">
                    Target
                  </DataTableHeadCell>
                  <DataTableHeadCell className="text-left font-medium normal-case tracking-normal">
                    Endpoint URL
                  </DataTableHeadCell>
                  <DataTableHeadCell className="text-right font-medium normal-case tracking-normal">
                    Action
                  </DataTableHeadCell>
                </tr>
              </thead>
              <tbody>
                {eligibleTargets.map((target) => (
                  <ReplayEventTargetRow
                    eventId={eventId}
                    key={target.id}
                    onReplayCreated={setLatestReplay}
                    projectId={projectId}
                    target={target}
                  />
                ))}
              </tbody>
            </DataTableShell>
            <Button
              className="self-start"
              disabled={runReplayAll.isPending}
              onClick={() => {
                void handleReplayAll();
              }}
              size="sm"
              type="button"
            >
              {runReplayAll.isPending ? "Replaying..." : allTargetsLabel}
            </Button>
            {runReplayAll.error?.message ? (
              <FormErrorMessage>{runReplayAll.error.message}</FormErrorMessage>
            ) : null}
            {latestReplay ? (
              <p className="text-sm text-muted-foreground">
                Replay started at {latestReplay.replayedAt.toLocaleString()} for{" "}
                {latestReplay.targetCount} target
                {latestReplay.targetCount === 1 ? "" : "s"}.
              </p>
            ) : null}
          </>
        ) : null}
      </CardContent>
    </Card>
  );
};
