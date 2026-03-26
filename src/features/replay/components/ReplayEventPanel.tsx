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
import { Checkbox } from "@/components/ui/checkbox";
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
  const [selectedTargetIdsState, setSelectedTargetIdsState] = useState<
    string[] | null
  >(null);
  const selectedTargetIds =
    selectedTargetIdsState !== null
      ? selectedTargetIdsState.filter((selectedTargetId) => {
          return eligibleTargets.some(
            (target) => target.id === selectedTargetId,
          );
        })
      : eligibleTargets.map((target) => target.id);
  const selectedCount = selectedTargetIds.length;
  const allSelected =
    eligibleTargets.length > 0 &&
    eligibleTargets.every((target) => selectedTargetIds.includes(target.id));

  const toggleTarget = (targetId: string) => {
    setSelectedTargetIdsState(
      selectedTargetIds.includes(targetId)
        ? selectedTargetIds.filter((value) => value !== targetId)
        : [...selectedTargetIds, targetId],
    );
  };

  const toggleAllTargets = () => {
    setSelectedTargetIdsState(
      allSelected ? [] : eligibleTargets.map((target) => target.id),
    );
  };

  const handleReplay = async () => {
    await runReplay.mutateAsync({
      eventId,
      projectId,
      targetIds: selectedTargetIds,
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <CardTitle>Replay event</CardTitle>
              <Badge variant="secondary">Manual replay</Badge>
            </div>
            <CardDescription>
              Replay sends the stored event through the delivery pipeline again
              and records fresh attempts.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {replay.isPending ? (
          <p className="text-sm text-muted-foreground">
            Loading replay targets...
          </p>
        ) : null}
        {!replay.isPending && eligibleTargets.length === 0 ? (
          <div className="rounded-[1.5rem] border border-dashed border-border/80 bg-background/40 p-6 text-sm text-muted-foreground">
            No enabled forwarding targets are currently eligible for replay.
          </div>
        ) : null}
        {eligibleTargets.length > 0 ? (
          <>
            <div className="flex items-center justify-between rounded-[1.25rem] border border-border/70 bg-background/60 p-4">
              <div className="flex flex-col gap-1">
                <span className="font-medium text-foreground">
                  Select all targets
                </span>
                <span className="text-sm text-muted-foreground">
                  Choose where this replay should be delivered.
                </span>
              </div>
              <Checkbox
                checked={allSelected}
                onCheckedChange={toggleAllTargets}
              />
            </div>
            <div className="flex flex-col gap-3">
              {eligibleTargets.map((target) => (
                <label
                  className="flex items-center justify-between gap-4 rounded-[1.25rem] border border-border/70 bg-background/40 p-4"
                  htmlFor={`replay-target-${target.id}`}
                  key={target.id}
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-foreground">
                      {target.name}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {target.url}
                    </span>
                  </div>
                  <Checkbox
                    checked={selectedTargetIds.includes(target.id)}
                    id={`replay-target-${target.id}`}
                    onCheckedChange={() => toggleTarget(target.id)}
                  />
                </label>
              ))}
            </div>
            <Button
              disabled={runReplay.isPending || selectedCount === 0}
              onClick={handleReplay}
              type="button"
            >
              {runReplay.isPending
                ? "Replaying..."
                : `Replay to ${selectedCount} target${selectedCount === 1 ? "" : "s"}`}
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
