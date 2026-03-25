"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { ForwardingTargetsPanel } from "@/features/forwarding-targets/components/ForwardingTargetsPanel";
import { getProjectIngestUrl } from "@/features/projects/lib/get-project-ingest-url";
import {
  type UpdateProjectInput,
  updateProjectInputSchema,
} from "@/features/projects/schemas/update-project-input-schema";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

type ProjectSettingsFormProps = {
  initialName: string;
  projectId: string;
  projectKey: string;
  signingSecret: string;
};

export const ProjectSettingsForm = ({
  initialName,
  projectId,
  projectKey,
  signingSecret,
}: ProjectSettingsFormProps) => {
  const router = useRouter();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const form = useForm<UpdateProjectInput>({
    resolver: zodResolver(updateProjectInputSchema),
    defaultValues: {
      projectId,
      name: initialName,
    },
  });
  const updateProject = useMutation(
    trpc.projects.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
        router.refresh();
      },
      onError: (error) => {
        form.setError("name", {
          message: error.message,
        });
      },
    }),
  );
  const archiveProject = useMutation(
    trpc.projects.archive.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
        router.push("/dashboard");
        router.refresh();
      },
    }),
  );

  const handleSubmit = form.handleSubmit(async (values) => {
    await updateProject.mutateAsync(values);
  });

  return (
    <div className="dashboard-grid">
      <form className="card stack" onSubmit={handleSubmit}>
        <div className="stack-sm">
          <h2>Project settings</h2>
          <p>Rename the project without changing its public ingest identity.</p>
        </div>
        <label className="stack-xs" htmlFor="project-settings-name">
          <span>Name</span>
          <input
            className="input"
            id="project-settings-name"
            type="text"
            {...form.register("name")}
          />
        </label>
        {form.formState.errors.name?.message ? (
          <p className="error-text">{form.formState.errors.name.message}</p>
        ) : null}
        <button
          className="button"
          disabled={updateProject.isPending}
          type="submit"
        >
          {updateProject.isPending ? "Saving..." : "Save changes"}
        </button>
      </form>
      <div className="card stack">
        <div className="stack-sm">
          <h2>Webhook endpoint</h2>
          <p>{getProjectIngestUrl(projectKey)}</p>
          <Link href={`/dashboard/projects/${projectId}/events`}>
            Open event explorer
          </Link>
        </div>
        <div className="stack-sm">
          <h2>Signing secret</h2>
          <p>{signingSecret}</p>
        </div>
        <button
          className="button button-secondary"
          disabled={archiveProject.isPending}
          onClick={() => archiveProject.mutate({ projectId })}
          type="button"
        >
          {archiveProject.isPending ? "Archiving..." : "Archive project"}
        </button>
      </div>
      <ForwardingTargetsPanel projectId={projectId} />
    </div>
  );
};
