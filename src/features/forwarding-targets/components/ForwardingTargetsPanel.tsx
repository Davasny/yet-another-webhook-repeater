"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { FormEvent, ReactNode } from "react";

import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

type ForwardingTargetsPanelProps = {
  projectId: string;
};

const readString = (formData: FormData, field: string) => {
  const value = formData.get(field);

  return typeof value === "string" ? value.trim() : "";
};

const MutationError = ({ children }: { children: ReactNode }) => {
  return children ? <p className="error-text">{children}</p> : null;
};

export const ForwardingTargetsPanel = ({
  projectId,
}: ForwardingTargetsPanelProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const targets = useQuery(
    trpc.forwardingTargets.listByProject.queryOptions({
      projectId,
    }),
  );
  const createTarget = useMutation(
    trpc.forwardingTargets.create.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );
  const updateTarget = useMutation(
    trpc.forwardingTargets.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );
  const deleteTarget = useMutation(
    trpc.forwardingTargets.delete.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );

  const handleCreateSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    await createTarget.mutateAsync({
      projectId,
      name: readString(formData, "name"),
      url: readString(formData, "url"),
    });

    form.reset();
  };

  const handleUpdateSubmit =
    (targetId: string) => async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const formData = new FormData(event.currentTarget);

      await updateTarget.mutateAsync({
        projectId,
        targetId,
        name: readString(formData, "name"),
        url: readString(formData, "url"),
        enabled: formData.get("enabled") === "on",
      });
    };

  return (
    <div className="card stack">
      <div className="stack-sm">
        <h2>Forwarding targets</h2>
        <p>Enabled targets receive new events asynchronously after capture.</p>
      </div>
      <form className="stack" onSubmit={handleCreateSubmit}>
        <div className="inline-form-grid">
          <label className="stack-xs" htmlFor="forwarding-target-name">
            <span>Name</span>
            <input
              className="input"
              id="forwarding-target-name"
              name="name"
              placeholder="Local receiver"
              required
              type="text"
            />
          </label>
          <label className="stack-xs" htmlFor="forwarding-target-url">
            <span>Destination URL</span>
            <input
              className="input"
              id="forwarding-target-url"
              name="url"
              placeholder="https://example.com/webhook"
              required
              type="url"
            />
          </label>
        </div>
        <button
          className="button"
          disabled={createTarget.isPending}
          type="submit"
        >
          {createTarget.isPending ? "Adding..." : "Add target"}
        </button>
        <MutationError>{createTarget.error?.message}</MutationError>
      </form>
      <div className="stack-sm">
        {targets.isPending ? <p>Loading targets...</p> : null}
        {targets.data?.length === 0 ? (
          <p>No forwarding targets configured yet.</p>
        ) : null}
        {targets.data?.map((target) => (
          <form
            className="card stack-sm list-divider"
            key={target.id}
            onSubmit={handleUpdateSubmit(target.id)}
          >
            <div className="row-between wrap-gap">
              <strong>{target.name}</strong>
              <span
                className={`status-pill status-${target.enabled ? "success" : "muted"}`}
              >
                {target.enabled ? "enabled" : "disabled"}
              </span>
            </div>
            <div className="inline-form-grid">
              <label className="stack-xs">
                <span>Name</span>
                <input
                  className="input"
                  defaultValue={target.name}
                  name="name"
                  required
                  type="text"
                />
              </label>
              <label className="stack-xs">
                <span>Destination URL</span>
                <input
                  className="input"
                  defaultValue={target.url}
                  name="url"
                  required
                  type="url"
                />
              </label>
            </div>
            <label
              className="row-between wrap-gap"
              htmlFor={`target-enabled-${target.id}`}
            >
              <span>Enabled</span>
              <input
                defaultChecked={target.enabled}
                id={`target-enabled-${target.id}`}
                name="enabled"
                type="checkbox"
              />
            </label>
            <div className="row-between wrap-gap">
              <button
                className="button"
                disabled={updateTarget.isPending}
                type="submit"
              >
                {updateTarget.isPending ? "Saving..." : "Save target"}
              </button>
              <button
                className="button button-secondary"
                disabled={deleteTarget.isPending}
                onClick={() =>
                  deleteTarget.mutate({
                    projectId,
                    targetId: target.id,
                  })
                }
                type="button"
              >
                {deleteTarget.isPending ? "Removing..." : "Delete target"}
              </button>
            </div>
          </form>
        ))}
        <MutationError>{updateTarget.error?.message}</MutationError>
        <MutationError>{deleteTarget.error?.message}</MutationError>
      </div>
    </div>
  );
};
