"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

type ForwardingTargetsPanelProps = {
  projectId: string;
};

const createForwardingTargetFormSchema = z.object({
  name: z.string().trim().min(2),
  url: z.string().trim().url(),
});

type CreateForwardingTargetFormValues = z.infer<
  typeof createForwardingTargetFormSchema
>;

const updateForwardingTargetFormSchema = z.object({
  enabled: z.boolean(),
  name: z.string().trim().min(2),
  url: z.string().trim().url(),
});

type UpdateForwardingTargetFormValues = z.infer<
  typeof updateForwardingTargetFormSchema
>;

const MutationError = ({ children }: { children: ReactNode }) => {
  return children ? (
    <p className="text-sm font-medium text-destructive">{children}</p>
  ) : null;
};

type ForwardingTargetCardProps = {
  isDeleting: boolean;
  isSaving: boolean;
  onDelete: () => void;
  onSave: (values: UpdateForwardingTargetFormValues) => Promise<void>;
  target: {
    enabled: boolean;
    id: string;
    name: string;
    url: string;
  };
};

const ForwardingTargetCard = ({
  isDeleting,
  isSaving,
  onDelete,
  onSave,
  target,
}: ForwardingTargetCardProps) => {
  const form = useForm<UpdateForwardingTargetFormValues>({
    defaultValues: {
      enabled: target.enabled,
      name: target.name,
      url: target.url,
    },
    resolver: zodResolver(updateForwardingTargetFormSchema),
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSave(values);
  });

  return (
    <Card className="border-border/70 bg-background/40">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-xl">{target.name}</CardTitle>
            <CardDescription>{target.url}</CardDescription>
          </div>
          <Badge variant={target.enabled ? "success" : "outline"}>
            {target.enabled ? "Enabled" : "Disabled"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 lg:grid-cols-2">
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
            </div>
            <FormField
              control={form.control}
              name="enabled"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-[1.25rem] border border-border/70 bg-background/60 p-4">
                  <div className="flex flex-col gap-1">
                    <FormLabel>Enabled</FormLabel>
                    <p className="text-sm text-muted-foreground">
                      Allow this target to receive new and replayed events.
                    </p>
                  </div>
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) =>
                        field.onChange(Boolean(checked))
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button disabled={isSaving} type="submit">
                {isSaving ? "Saving..." : "Save target"}
              </Button>
              <Button
                disabled={isDeleting}
                onClick={onDelete}
                type="button"
                variant="secondary"
              >
                {isDeleting ? "Removing..." : "Delete target"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export const ForwardingTargetsPanel = ({
  projectId,
}: ForwardingTargetsPanelProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const createForm = useForm<CreateForwardingTargetFormValues>({
    defaultValues: {
      name: "",
      url: "",
    },
    resolver: zodResolver(createForwardingTargetFormSchema),
  });
  const targets = useQuery(
    trpc.forwardingTargets.listByProject.queryOptions({
      projectId,
    }),
  );
  const createTarget = useMutation(
    trpc.forwardingTargets.create.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );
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
      },
    }),
  );

  const handleCreateSubmit = createForm.handleSubmit(async (values) => {
    await createTarget.mutateAsync({
      name: values.name,
      projectId,
      url: values.url,
    });

    createForm.reset({
      name: "",
      url: "",
    });
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Forwarding targets</CardTitle>
        <CardDescription>
          Enabled targets receive new events asynchronously after capture.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <Form {...createForm}>
          <form className="flex flex-col gap-4" onSubmit={handleCreateSubmit}>
            <div className="grid gap-4 lg:grid-cols-2">
              <FormField
                control={createForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Local receiver"
                        type="text"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Destination URL</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://example.com/webhook"
                        type="url"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button disabled={createTarget.isPending} type="submit">
              {createTarget.isPending ? "Adding..." : "Add target"}
            </Button>
            <MutationError>{createTarget.error?.message}</MutationError>
          </form>
        </Form>

        <div className="flex flex-col gap-4">
          {targets.isPending ? (
            <p className="text-sm text-muted-foreground">Loading targets...</p>
          ) : null}
          {targets.data?.length === 0 ? (
            <div className="rounded-[1.5rem] border border-dashed border-border/80 bg-background/40 p-6 text-sm text-muted-foreground">
              No forwarding targets configured yet.
            </div>
          ) : null}
          {targets.data?.map((target) => (
            <ForwardingTargetCard
              isDeleting={deleteTarget.isPending}
              isSaving={updateTarget.isPending}
              key={target.id}
              onDelete={() =>
                deleteTarget.mutate({
                  projectId,
                  targetId: target.id,
                })
              }
              onSave={async (values) => {
                await updateTarget.mutateAsync({
                  enabled: values.enabled,
                  name: values.name,
                  projectId,
                  targetId: target.id,
                  url: values.url,
                });
              }}
              target={target}
            />
          ))}
          <MutationError>{updateTarget.error?.message}</MutationError>
          <MutationError>{deleteTarget.error?.message}</MutationError>
        </div>
      </CardContent>
    </Card>
  );
};
