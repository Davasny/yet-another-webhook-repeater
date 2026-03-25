"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useEffect, useMemo, useState } from "react";

import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

type ReplayEventPanelProps = {
  eventId: string;
  projectId: string;
};

const MutationError = ({ children }: { children: ReactNode }) => {
  return children ? <p className="error-text">{children}</p> : null;
};

export const ReplayEventPanel = ({
  eventId,
  projectId,
}: ReplayEventPanelProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const replay = useQuery(
    trpc.replay.listForEvent.queryOptions({
      projectId,
      eventId,
    }),
  );
  const [selectedTargetIds, setSelectedTargetIds] = useState<string[]>([]);
  const runReplay = useMutation(
    trpc.replay.runSingleEvent.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );

  useEffect(() => {
    if (!replay.data?.eligibleTargets) {
      return;
    }

    setSelectedTargetIds((currentSelection) => {
      if (currentSelection.length > 0) {
        return currentSelection.filter((targetId) => {
          return replay.data.eligibleTargets.some(
            (target) => target.id === targetId,
          );
        });
      }

      return replay.data.eligibleTargets.map((target) => target.id);
    });
  }, [replay.data]);

  const selectedCount = selectedTargetIds.length;
  const eligibleTargets = replay.data?.eligibleTargets ?? [];
  const allSelected = useMemo(() => {
    return (
      eligibleTargets.length > 0 &&
      eligibleTargets.every((target) => {
        return selectedTargetIds.includes(target.id);
      })
    );
  }, [eligibleTargets, selectedTargetIds]);

  const toggleTarget = (targetId: string) => {
    setSelectedTargetIds((currentSelection) => {
      return currentSelection.includes(targetId)
        ? currentSelection.filter((value) => value !== targetId)
        : [...currentSelection, targetId];
    });
  };

  const toggleAllTargets = () => {
    setSelectedTargetIds(
      allSelected ? [] : eligibleTargets.map((target) => target.id),
    );
  };

  return (
    <div className="card stack">
      <div className="stack-sm">
        <div className="row-between wrap-gap">
          <h2>Replay event</h2>
          <span className="status-pill status-muted">manual replay</span>
        </div>
        <p>
          Replay sends the stored event through the existing delivery pipeline
          again and records fresh delivery attempts.
        </p>
      </div>
      {replay.isPending ? <p>Loading replay targets...</p> : null}
      {!replay.isPending && eligibleTargets.length === 0 ? (
        <p>No enabled forwarding targets are currently eligible for replay.</p>
      ) : null}
      {eligibleTargets.length > 0 ? (
        <div className="stack-sm">
          <label className="row-between wrap-gap" htmlFor="replay-select-all">
            <span>Select all targets</span>
            <input
              checked={allSelected}
              id="replay-select-all"
              onChange={toggleAllTargets}
              type="checkbox"
            />
          </label>
          <div className="stack-sm">
            {eligibleTargets.map((target) => (
              <label
                className="card stack-xs list-divider"
                htmlFor={`replay-target-${target.id}`}
                key={target.id}
              >
                <div className="row-between wrap-gap">
                  <strong>{target.name}</strong>
                  <input
                    checked={selectedTargetIds.includes(target.id)}
                    id={`replay-target-${target.id}`}
                    onChange={() => toggleTarget(target.id)}
                    type="checkbox"
                  />
                </div>
                <span className="text-muted">{target.url}</span>
              </label>
            ))}
          </div>
          <button
            className="button"
            disabled={runReplay.isPending || selectedCount === 0}
            onClick={() =>
              runReplay.mutate({
                eventId,
                projectId,
                targetIds: selectedTargetIds,
              })
            }
            type="button"
          >
            {runReplay.isPending
              ? "Replaying..."
              : `Replay to ${selectedCount} target${selectedCount === 1 ? "" : "s"}`}
          </button>
          <MutationError>{runReplay.error?.message}</MutationError>
          {runReplay.data ? (
            <p className="text-muted">
              Replay started at {runReplay.data.replayedAt.toLocaleString()} for{" "}
              {runReplay.data.targetCount} target
              {runReplay.data.targetCount === 1 ? "" : "s"}.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
