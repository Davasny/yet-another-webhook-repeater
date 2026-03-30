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
import { InfoTile } from "@/components/ui/info-tile/info-tile";
import { InfoTileLabel } from "@/components/ui/info-tile/info-tile-label";
import { InfoTileValue } from "@/components/ui/info-tile/info-tile-value";
import { CreateOrganizationForm } from "@/features/organizations/components/create-organization-form";
import { OrganizationSwitcher } from "@/features/organizations/components/organization-switcher";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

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
              <InfoTile>
                <InfoTileLabel>Name</InfoTileLabel>
                <InfoTileValue className="font-display text-2xl font-medium tracking-tight">
                  {currentOrganization.data.organization.name}
                </InfoTileValue>
              </InfoTile>
              <InfoTile>
                <InfoTileLabel>Slug</InfoTileLabel>
                <InfoTileValue>
                  {currentOrganization.data.organization.slug}
                </InfoTileValue>
              </InfoTile>
              <InfoTile>
                <InfoTileLabel>Role</InfoTileLabel>
                <InfoTileValue className="capitalize">
                  {currentOrganization.data.membership?.role}
                </InfoTileValue>
              </InfoTile>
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
