"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FormErrorMessage } from "@/components/ui/form-error-message/form-error-message";
import { Switch } from "@/components/ui/switch";
import type { ForwardingTarget } from "@/features/forwarding-targets/components/forwarding-target";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

type ForwardingTargetTableRowProps = {
  onEdit: () => void;
  projectId: string;
  target: ForwardingTarget;
};

export const ForwardingTargetTableRow = ({
  onEdit,
  projectId,
  target,
}: ForwardingTargetTableRowProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const updateTarget = useMutation(
    trpc.forwardingTargets.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );
  const deleteTarget = useMutation(
    trpc.forwardingTargets.delete.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
        setIsDeleteDialogOpen(false);
      },
    }),
  );

  const handleToggleEnabled = async (nextEnabled: boolean) => {
    await updateTarget.mutateAsync({
      enabled: nextEnabled,
      maxAttempts: target.maxAttempts,
      name: target.name,
      projectId,
      targetId: target.id,
      url: target.url,
    });
  };

  const handleDeleteTarget = async () => {
    await deleteTarget.mutateAsync({
      projectId,
      targetId: target.id,
    });
  };

  return (
    <tr className="border-b border-border/60">
      <td className="px-4 py-3 text-sm font-medium text-foreground">
        {target.name}
      </td>
      <td className="px-4 py-3 text-xs font-mono text-muted-foreground">
        {target.url}
      </td>
      <td className="px-4 py-3 text-sm text-foreground">
        {target.maxAttempts}
      </td>
      <td className="px-4 py-3">
        <Switch
          checked={target.enabled}
          disabled={updateTarget.isPending}
          onCheckedChange={(checked) => {
            void handleToggleEnabled(checked);
          }}
        />
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-col gap-2">
          <div className="flex flex-row items-center gap-2">
            <Button
              disabled={updateTarget.isPending || deleteTarget.isPending}
              onClick={onEdit}
              size="sm"
              type="button"
              variant="outline"
            >
              Edit
            </Button>
            <Button
              disabled={deleteTarget.isPending}
              onClick={() => setIsDeleteDialogOpen(true)}
              size="sm"
              type="button"
              variant="secondary"
            >
              {deleteTarget.isPending ? "Removing..." : "Delete"}
            </Button>
          </div>
          {updateTarget.error?.message ? (
            <FormErrorMessage>{updateTarget.error.message}</FormErrorMessage>
          ) : null}
          {deleteTarget.error?.message ? (
            <FormErrorMessage>{deleteTarget.error.message}</FormErrorMessage>
          ) : null}
        </div>

        <AlertDialog
          onOpenChange={setIsDeleteDialogOpen}
          open={isDeleteDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete forwarding target</AlertDialogTitle>
              <AlertDialogDescription>
                Delete "{target.name}"? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </AlertDialogCancel>
              <AlertDialogAction asChild>
                <Button
                  disabled={deleteTarget.isPending}
                  onClick={() => {
                    void handleDeleteTarget();
                  }}
                  type="button"
                  variant="destructive"
                >
                  {deleteTarget.isPending ? "Deleting..." : "Delete"}
                </Button>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </td>
    </tr>
  );
};
