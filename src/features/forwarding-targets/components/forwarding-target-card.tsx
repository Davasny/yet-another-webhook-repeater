"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { FormErrorMessage } from "@/components/ui/form-error-message/form-error-message";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { ForwardingTarget } from "@/features/forwarding-targets/components/forwarding-target";
import {
  type UpdateForwardingTargetFormValues,
  updateForwardingTargetFormSchema,
} from "@/features/forwarding-targets/components/update-forwarding-target-form-schema";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";
import { cn } from "@/lib/utils";

type ForwardingTargetCardProps = {
  projectId: string;
  target: ForwardingTarget;
};

export const ForwardingTargetCard = ({
  projectId,
  target,
}: ForwardingTargetCardProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const form = useForm<UpdateForwardingTargetFormValues>({
    defaultValues: {
      enabled: target.enabled,
      maxAttempts: target.maxAttempts,
      name: target.name,
      url: target.url,
    },
    resolver: zodResolver(updateForwardingTargetFormSchema),
  });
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

  const handleSubmit = form.handleSubmit(async (values) => {
    await updateTarget.mutateAsync({
      enabled: values.enabled,
      maxAttempts: values.maxAttempts,
      name: values.name,
      projectId,
      targetId: target.id,
      url: values.url,
    });
  });
  const enabled = form.watch("enabled");

  const handleEnabledChange = async (nextEnabled: boolean) => {
    const previousEnabled = form.getValues("enabled");
    const currentValues = form.getValues();

    form.setValue("enabled", nextEnabled, { shouldDirty: true });

    try {
      await updateTarget.mutateAsync({
        enabled: nextEnabled,
        maxAttempts: currentValues.maxAttempts,
        name: currentValues.name,
        projectId,
        targetId: target.id,
        url: currentValues.url,
      });
    } catch {
      form.setValue("enabled", previousEnabled, { shouldDirty: true });
    }
  };

  const handleDeleteTarget = async () => {
    await deleteTarget.mutateAsync({
      projectId,
      targetId: target.id,
    });
  };

  return (
    <Card
      className={cn(
        "border-border bg-background transition-opacity",
        enabled ? "opacity-100" : "opacity-55",
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-1">
          <CardTitle className="text-base">{target.name}</CardTitle>
          <CardDescription className="font-mono text-xs">
            {target.url}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <Form {...form}>
          <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
            <FormField
              control={form.control}
              name="enabled"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <FormLabel className="text-xs">Enabled</FormLabel>
                    <FormDescription className="text-xs">
                      Receive new and replayed events.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      disabled={updateTarget.isPending}
                      onCheckedChange={(checked) => {
                        void handleEnabledChange(checked);
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="maxAttempts"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Max attempts</FormLabel>
                  <FormControl>
                    <Input
                      max={5}
                      min={1}
                      onChange={(event) => {
                        field.onChange(Number(event.target.value));
                      }}
                      step={1}
                      type="number"
                      value={field.value}
                    />
                  </FormControl>
                  <FormDescription className="text-xs">
                    Retries for transient failures like HTTP 5xx, 429, or
                    timeouts.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button disabled={updateTarget.isPending} size="sm" type="submit">
                {updateTarget.isPending ? "Saving..." : "Save"}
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
          </form>
        </Form>
      </CardContent>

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
    </Card>
  );
};
