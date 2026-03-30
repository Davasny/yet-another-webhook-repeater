"use client";

import { useQuery } from "@tanstack/react-query";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AddOrganizationMemberForm } from "@/features/organizations/components/add-organization-member-form";
import { OrganizationMemberListItem } from "@/features/organizations/components/organization-member-list-item";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

export const OrganizationMembersSettings = () => {
  const trpc = useTRPC();
  const membersQuery = useQuery(trpc.organizations.listMembers.queryOptions());

  if (!membersQuery.data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Organization members</CardTitle>
          <CardDescription>Loading members...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Add member</CardTitle>
          <CardDescription>
            Add an existing account to this organization and set the initial
            role.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AddOrganizationMemberForm
            canManageMembers={membersQuery.data.canManageMembers}
          />
          {!membersQuery.data.canManageMembers ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Only owners can add members.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>
            Manage member roles and remove access for this organization.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {membersQuery.data.members.map((member) => {
            return (
              <OrganizationMemberListItem
                canManageMembers={membersQuery.data.canManageMembers}
                key={member.id}
                member={member}
              />
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
};
