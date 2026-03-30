"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormErrorMessage } from "@/components/ui/form-error-message/form-error-message";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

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
    return (
      <Card>
        <CardHeader>
          <CardTitle>Organizations</CardTitle>
          <CardDescription>Loading organizations...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Organizations</CardTitle>
        <CardDescription>
          Switch the active organization for future app actions.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {organizations.data.map((organization) => {
          return (
            <div
              className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/40 p-3"
              key={organization.id}
            >
              <div className="flex flex-col gap-1">
                <span className="font-medium text-foreground">
                  {organization.name}
                </span>
                <span className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                  {organization.role}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {organization.isCurrent ? <Badge>Current</Badge> : null}
                <Button
                  disabled={
                    setCurrentOrganization.isPending || organization.isCurrent
                  }
                  onClick={() =>
                    setCurrentOrganization.mutate({
                      organizationId: organization.id,
                    })
                  }
                  type="button"
                  variant={organization.isCurrent ? "secondary" : "outline"}
                >
                  {organization.isCurrent ? "Active" : "Switch"}
                </Button>
              </div>
            </div>
          );
        })}
        {setCurrentOrganization.error ? (
          <FormErrorMessage>
            {setCurrentOrganization.error.message}
          </FormErrorMessage>
        ) : null}
      </CardContent>
    </Card>
  );
};
