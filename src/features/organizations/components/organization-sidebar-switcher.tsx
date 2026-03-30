"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { CreateOrganizationForm } from "@/features/organizations/components/create-organization-form";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

const CREATE_VALUE = "__create__";

export const OrganizationSidebarSwitcher = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const organizations = useQuery(trpc.organizations.list.queryOptions());
  const setCurrentOrganization = useMutation(
    trpc.organizations.setCurrent.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );

  const currentOrganization = organizations.data?.find((organization) => {
    return organization.isCurrent;
  });

  return (
    <>
      <div className="flex flex-col gap-2 px-1">
        <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-primary">
          Organization
        </span>
        <Select
          onValueChange={(value) => {
            if (value === CREATE_VALUE) {
              setIsCreateOpen(true);
              return;
            }

            if (!currentOrganization || value !== currentOrganization.id) {
              setCurrentOrganization.mutate({ organizationId: value });
            }
          }}
          value={currentOrganization?.id}
        >
          <SelectTrigger className="h-10 px-3.5">
            <div className="flex min-w-0 items-center gap-2">
              <Building2 className="size-4 text-muted-foreground" />
              <SelectValue placeholder="Choose organization" />
            </div>
          </SelectTrigger>
          <SelectContent>
            {organizations.data?.map((organization) => (
              <SelectItem key={organization.id} value={organization.id}>
                {organization.name}
              </SelectItem>
            ))}
            <SelectSeparator />
            <SelectItem value={CREATE_VALUE}>+ Create organization</SelectItem>
          </SelectContent>
        </Select>
        {setCurrentOrganization.error ? (
          <p className="text-xs font-medium text-destructive">
            {setCurrentOrganization.error.message}
          </p>
        ) : null}
      </div>

      <Sheet onOpenChange={setIsCreateOpen} open={isCreateOpen}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Create organization</SheetTitle>
            <SheetDescription>
              Add a new org and switch the workspace context immediately.
            </SheetDescription>
          </SheetHeader>
          <div className="mt-6 flex flex-col gap-4">
            <CreateOrganizationForm
              mode="plain"
              onSuccess={() => setIsCreateOpen(false)}
            />
            <Button
              onClick={() => setIsCreateOpen(false)}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};
