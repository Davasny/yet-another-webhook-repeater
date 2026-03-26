"use client";

import { useQuery } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreateOrganizationForm } from "@/features/organizations/components/CreateOrganizationForm";
import { OrganizationSwitcher } from "@/features/organizations/components/OrganizationSwitcher";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

export const OrganizationDashboard = () => {
  const trpc = useTRPC();
  const currentOrganization = useQuery(
    trpc.organizations.getCurrent.queryOptions(),
  );

  return (
    <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr_0.9fr]">
      <Card className="border-primary/15 bg-card/92">
        <CardHeader>
          <Badge className="w-fit" variant="secondary">
            Active context
          </Badge>
          <CardTitle>Current organization</CardTitle>
          <CardDescription>
            Protected app requests resolve this organization context on the
            backend.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {currentOrganization.data?.organization ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-[1.25rem] border border-border/70 bg-background/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Name
                </p>
                <p className="mt-2 font-display text-2xl font-medium tracking-tight">
                  {currentOrganization.data.organization.name}
                </p>
              </div>
              <div className="rounded-[1.25rem] border border-border/70 bg-background/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Slug
                </p>
                <p className="mt-2 text-sm text-foreground">
                  {currentOrganization.data.organization.slug}
                </p>
              </div>
              <div className="rounded-[1.25rem] border border-border/70 bg-background/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Role
                </p>
                <p className="mt-2 text-sm capitalize text-foreground">
                  {currentOrganization.data.membership?.role}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Loading current organization...
            </p>
          )}
        </CardContent>
      </Card>
      <OrganizationSwitcher />
      <CreateOrganizationForm />
    </section>
  );
};
