"use client";

import { useQuery } from "@tanstack/react-query";

import { CreateOrganizationForm } from "@/features/organizations/components/CreateOrganizationForm";
import { OrganizationSwitcher } from "@/features/organizations/components/OrganizationSwitcher";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

export const OrganizationDashboard = () => {
  const trpc = useTRPC();
  const currentOrganization = useQuery(
    trpc.organizations.getCurrent.queryOptions(),
  );

  return (
    <div className="dashboard-grid">
      <div className="card stack">
        <div className="stack-sm">
          <h2>Current organization</h2>
          <p>
            Protected app requests resolve this organization context on the
            backend.
          </p>
        </div>
        {currentOrganization.data?.organization ? (
          <div className="stack-xs">
            <strong>{currentOrganization.data.organization.name}</strong>
            <span>{currentOrganization.data.organization.slug}</span>
            <span>{currentOrganization.data.membership?.role}</span>
          </div>
        ) : (
          <p>Loading current organization...</p>
        )}
      </div>
      <OrganizationSwitcher />
      <CreateOrganizationForm />
    </div>
  );
};
