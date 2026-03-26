"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ReplayEventTarget,
  ReplayEventTargetRow,
} from "@/features/replay/components/ReplayEventTargetRow";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

type ReplayEventPanelProps = {
  eventId: string;
  projectId: string;
};

const MutationError = ({ children }: { children: string | undefined }) => {
  return children ? (
    <p className="text-sm font-medium text-destructive">{children}</p>
  ) : null;
};

export const ReplayEventPanel = ({
  eventId,
  projectId,
}: ReplayEventPanelProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const replay = useQuery(
    trpc.replay.listForEvent.queryOptions({
      eventId,
      projectId,
    }),
  );
  const runReplay = useMutation(
    trpc.replay.runSingleEvent.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );

  const eligibleTargets = replay.data?.eligibleTargets ?? [];
  const handleReplay = async (targetIds: string[]) => {
    await runReplay.mutateAsync({
      eventId,
      projectId,
      targetIds,
    });
  };

  const isReplayPendingForTargets = (targets: ReplayEventTarget[]) => {
    if (!runReplay.isPending || !runReplay.variables) {
      return false;
    }

    if (runReplay.variables.targetIds.length !== targets.length) {
      return false;
    }

    return targets.every((target) => {
      return runReplay.variables.targetIds.includes(target.id);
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
            <div className="overflow-x-auto rounded-md border border-border/70 bg-background/60">
              <table className="w-full min-w-[36rem] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border/70 text-left text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Target</th>
                    <th className="px-4 py-3 font-medium">Endpoint URL</th>
                    <th className="px-4 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {eligibleTargets.map((target) => (
                    <ReplayEventTargetRow
                      isPending={isReplayPendingForTargets([target])}
                      key={target.id}
                      onReplay={() => {
                        void handleReplay([target.id]);
                      }}
                      target={target}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            <Button
              className="self-start"
              disabled={runReplay.isPending}
              onClick={() => {
                void handleReplay(eligibleTargets.map((target) => target.id));
              }}
              size="sm"
              type="button"
            >
              {isReplayPendingForTargets(eligibleTargets)
                ? "Replaying..."
                : allTargetsLabel}
            </Button>
            <MutationError>{runReplay.error?.message}</MutationError>
            {runReplay.data ? (
              <p className="text-sm text-muted-foreground">
                Replay started at {runReplay.data.replayedAt.toLocaleString()}{" "}
                for {runReplay.data.targetCount} target
                {runReplay.data.targetCount === 1 ? "" : "s"}.
              </p>
            ) : null}
          </>
        ) : null}
      </CardContent>
    </Card>
  );
};
