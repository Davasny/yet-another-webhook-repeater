"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

export const OrganizationSwitcher = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const organizations = useQuery(trpc.organizations.list.queryOptions());
  const setCurrentOrganization = useMutation(
    trpc.organizations.setCurrent.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );

  if (!organizations.data) {
    return <p>Loading organizations...</p>;
  }

  return (
    <div className="card stack">
      <div className="stack-sm">
        <h2>Organizations</h2>
        <p>Switch the active organization for future app actions.</p>
      </div>
      <div className="stack-sm">
        {organizations.data.map((organization) => {
          return (
            <button
              className={
                organization.isCurrent ? "button" : "button button-secondary"
              }
              disabled={
                setCurrentOrganization.isPending || organization.isCurrent
              }
              key={organization.id}
              onClick={() =>
                setCurrentOrganization.mutate({
                  organizationId: organization.id,
                })
              }
              type="button"
            >
              {organization.name} · {organization.role}
            </button>
          );
        })}
      </div>
      {setCurrentOrganization.error ? (
        <p className="error-text">{setCurrentOrganization.error.message}</p>
      ) : null}
    </div>
  );
};
