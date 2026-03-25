"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  type CreateOrganizationInput,
  createOrganizationInputSchema,
} from "@/features/organizations/schemas/create-organization-input-schema";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

export const CreateOrganizationForm = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const form = useForm<CreateOrganizationInput>({
    resolver: zodResolver(createOrganizationInputSchema),
    defaultValues: {
      name: "",
    },
  });
  const createOrganization = useMutation(
    trpc.organizations.create.mutationOptions({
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
    await createOrganization.mutateAsync(values);
  });

  return (
    <form className="card stack" onSubmit={handleSubmit}>
      <div className="stack-sm">
        <h2>Create organization</h2>
        <p>Every project belongs to an organization context.</p>
      </div>
      <label className="stack-xs" htmlFor="organization-name">
        <span>Name</span>
        <input
          className="input"
          id="organization-name"
          type="text"
          {...form.register("name")}
        />
      </label>
      {form.formState.errors.name?.message ? (
        <p className="error-text">{form.formState.errors.name.message}</p>
      ) : null}
      <button
        className="button"
        disabled={createOrganization.isPending}
        type="submit"
      >
        {createOrganization.isPending ? "Creating..." : "Create organization"}
      </button>
    </form>
  );
};
