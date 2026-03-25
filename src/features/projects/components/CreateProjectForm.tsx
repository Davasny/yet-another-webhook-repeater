"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  type CreateProjectInput,
  createProjectInputSchema,
} from "@/features/projects/schemas/create-project-input-schema";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

export const CreateProjectForm = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const form = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectInputSchema),
    defaultValues: {
      name: "",
    },
  });
  const createProject = useMutation(
    trpc.projects.create.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
        form.reset({
          name: "",
        });
      },
      onError: (error) => {
        form.setError("name", {
          message: error.message,
        });
      },
    }),
  );

  const handleSubmit = form.handleSubmit(async (values) => {
    await createProject.mutateAsync(values);
  });

  return (
    <form className="card stack" onSubmit={handleSubmit}>
      <div className="stack-sm">
        <h2>Create project</h2>
        <p>Provision a stable ingest endpoint for a new webhook source.</p>
      </div>
      <label className="stack-xs" htmlFor="project-name">
        <span>Name</span>
        <input
          className="input"
          id="project-name"
          type="text"
          {...form.register("name")}
        />
      </label>
      {form.formState.errors.name?.message ? (
        <p className="error-text">{form.formState.errors.name.message}</p>
      ) : null}
      <button
        className="button"
        disabled={createProject.isPending}
        type="submit"
      >
        {createProject.isPending ? "Creating..." : "Create project"}
      </button>
    </form>
  );
};
