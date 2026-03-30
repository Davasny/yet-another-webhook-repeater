"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OrganizationRoleBadge } from "@/features/organizations/components/organization-role-badge";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

type OrganizationMemberListItemProps = {
  canManageMembers: boolean;
  member: {
    email: string;
    id: string;
    isCurrentUser: boolean;
    name: string;
    role: string;
  };
};

const isEditableRole = (role: string) => {
  const normalizedRole = role.trim().toLowerCase();

  return normalizedRole === "owner" || normalizedRole === "member";
};

export const OrganizationMemberListItem = ({
  canManageMembers,
  member,
}: OrganizationMemberListItemProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const updateRole = useMutation(
    trpc.organizations.updateMemberRole.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );
  const removeMember = useMutation(
    trpc.organizations.removeMember.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );

  const editableRole = isEditableRole(member.role);
  const canEditRole = canManageMembers && editableRole;
  const canRemoveMember = canManageMembers && !member.isCurrentUser;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-background/40 p-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-1">
        <p className="font-medium text-foreground">{member.name}</p>
        <p className="text-sm text-muted-foreground">{member.email}</p>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        {editableRole ? (
          <Select
            disabled={!canEditRole || updateRole.isPending}
            onValueChange={(value) => {
              if (value === member.role) {
                return;
              }

              updateRole.mutate({
                memberId: member.id,
                role: value === "owner" ? "owner" : "member",
              });
            }}
            value={member.role}
          >
            <SelectTrigger className="w-[10rem]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="member">member</SelectItem>
              <SelectItem value="owner">owner</SelectItem>
            </SelectContent>
          </Select>
        ) : (
          <OrganizationRoleBadge role={member.role} />
        )}

        <Button
          disabled={!canRemoveMember || removeMember.isPending}
          onClick={() => removeMember.mutate({ memberId: member.id })}
          type="button"
          variant="outline"
        >
          {removeMember.isPending ? "Removing..." : "Remove"}
        </Button>
      </div>
    </div>
  );
};
