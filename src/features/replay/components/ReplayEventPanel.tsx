"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
    <section className="overflow-hidden rounded-[1.25rem] border border-border/70 bg-background/40">
      <div className="flex flex-col gap-2 border-b border-border/70 p-6">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold text-foreground">
            Replay event
          </h2>
          <Badge variant="secondary">Manual replay</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Replay sends the stored event through the delivery pipeline again and
          records fresh attempts.
        </p>
      </div>
      <div className="flex flex-col gap-4 p-6">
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
            <div className="overflow-x-auto rounded-[1.25rem] border border-border/70 bg-background/60">
              <table className="w-full min-w-[36rem] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border/70 text-left text-muted-foreground">
                    <th className="h-12 w-16 px-4 py-3">
                      <Checkbox
                        className="block"
                        checked={allSelected}
                        onCheckedChange={toggleAllTargets}
                      />
                    </th>
                    <th className="px-4 py-3 font-medium">Target</th>
                    <th className="px-4 py-3 font-medium">Endpoint URL</th>
                  </tr>
                </thead>
                <tbody>
                  {eligibleTargets.map((target) => (
                    <tr
                      className="border-b border-border/60 last:border-0"
                      key={target.id}
                    >
                      <td className="h-12 px-4 py-3 align-middle">
                        <Checkbox
                          className="block"
                          checked={selectedTargetIds.includes(target.id)}
                          id={`replay-target-${target.id}`}
                          onCheckedChange={() => toggleTarget(target.id)}
                        />
                      </td>
                      <td className="px-4 py-3 align-middle font-medium text-foreground">
                        <label
                          className="cursor-pointer"
                          htmlFor={`replay-target-${target.id}`}
                        >
                          {target.name}
                        </label>
                      </td>
                      <td className="px-4 py-3 align-middle text-muted-foreground">
                        {target.url}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button
              className="self-start"
              disabled={runReplay.isPending || selectedCount === 0}
              onClick={handleReplay}
              size="sm"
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
      </div>
    </section>
  );
};
