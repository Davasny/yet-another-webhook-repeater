"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

type ForwardingTargetEditDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  projectId: string;
  target: ForwardingTarget;
};

export const ForwardingTargetEditDialog = ({
  isOpen,
  onOpenChange,
  projectId,
  target,
}: ForwardingTargetEditDialogProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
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

  const handleSubmit = form.handleSubmit(async (values) => {
    await updateTarget.mutateAsync({
      enabled: values.enabled,
      maxAttempts: values.maxAttempts,
      name: values.name,
      projectId,
      targetId: target.id,
      url: values.url,
    });
    onOpenChange(false);
  });

  return (
    <Dialog onOpenChange={onOpenChange} open={isOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit forwarding target</DialogTitle>
          <DialogDescription>
            Update target details and retry behavior for this destination.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input type="text" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destination URL</FormLabel>
                  <FormControl>
                    <Input type="url" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="maxAttempts"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Max attempts</FormLabel>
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
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="enabled"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-md border border-border p-3">
                  <div className="flex flex-col gap-1">
                    <FormLabel>Enabled</FormLabel>
                    <FormDescription>
                      Receive new and replayed events.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <Button disabled={updateTarget.isPending} type="submit">
              {updateTarget.isPending ? "Saving..." : "Save changes"}
            </Button>
            {updateTarget.error?.message ? (
              <FormErrorMessage>{updateTarget.error.message}</FormErrorMessage>
            ) : null}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
