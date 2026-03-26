"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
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
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";
import { cn } from "@/lib/utils";

type ForwardingTargetsPanelProps = {
  projectId: string;
  variant: "cards" | "table";
};

type ForwardingTarget = {
  enabled: boolean;
  id: string;
  maxAttempts: number;
  name: string;
  url: string;
};

const createForwardingTargetFormSchema = z.object({
  maxAttempts: z.number().int().min(1).max(5),
  name: z.string().trim().min(2),
  url: z.string().trim().url(),
});

type CreateForwardingTargetFormValues = z.infer<
  typeof createForwardingTargetFormSchema
>;

const updateForwardingTargetFormSchema = z.object({
  enabled: z.boolean(),
  maxAttempts: z.number().int().min(1).max(5),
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
  isTogglingEnabled: boolean;
  onDelete: () => void;
  onSave: (values: UpdateForwardingTargetFormValues) => Promise<void>;
  onToggleEnabled: (values: UpdateForwardingTargetFormValues) => Promise<void>;
  target: ForwardingTarget;
};

const ForwardingTargetCard = ({
  isDeleting,
  isSaving,
  isTogglingEnabled,
  onDelete,
  onSave,
  onToggleEnabled,
  target,
}: ForwardingTargetCardProps) => {
  const form = useForm<UpdateForwardingTargetFormValues>({
    defaultValues: {
      enabled: target.enabled,
      maxAttempts: target.maxAttempts,
      name: target.name,
      url: target.url,
    },
    resolver: zodResolver(updateForwardingTargetFormSchema),
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSave(values);
  });
  const enabled = form.watch("enabled");

  const handleEnabledChange = async (nextEnabled: boolean) => {
    const previousEnabled = form.getValues("enabled");
    const currentValues = form.getValues();

    form.setValue("enabled", nextEnabled, { shouldDirty: true });

    try {
      await onToggleEnabled({
        ...currentValues,
        enabled: nextEnabled,
      });
    } catch {
      form.setValue("enabled", previousEnabled, { shouldDirty: true });
    }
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
                      disabled={isTogglingEnabled || isSaving}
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
              <Button
                disabled={isSaving || isTogglingEnabled}
                size="sm"
                type="submit"
              >
                {isSaving ? "Saving..." : "Save"}
              </Button>
              <Button
                disabled={isDeleting}
                onClick={onDelete}
                size="sm"
                type="button"
                variant="secondary"
              >
                {isDeleting ? "Removing..." : "Delete"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

type ForwardingTargetTableRowProps = {
  isDeleting: boolean;
  isTogglingEnabled: boolean;
  onDelete: () => void;
  onEdit: () => void;
  onToggleEnabled: (nextEnabled: boolean) => Promise<void>;
  target: ForwardingTarget;
};

const ForwardingTargetTableRow = ({
  isDeleting,
  isTogglingEnabled,
  onDelete,
  onEdit,
  onToggleEnabled,
  target,
}: ForwardingTargetTableRowProps) => {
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
          disabled={isTogglingEnabled}
          onCheckedChange={(checked) => {
            void onToggleEnabled(checked);
          }}
        />
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-row items-center gap-2">
          <Button onClick={onEdit} size="sm" type="button" variant="outline">
            Edit
          </Button>
          <Button
            disabled={isDeleting}
            onClick={onDelete}
            size="sm"
            type="button"
            variant="secondary"
          >
            {isDeleting ? "Removing..." : "Delete"}
          </Button>
        </div>
      </td>
    </tr>
  );
};

type ForwardingTargetEditDialogProps = {
  isOpen: boolean;
  isSaving: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (values: UpdateForwardingTargetFormValues) => Promise<void>;
  target: ForwardingTarget;
};

const ForwardingTargetEditDialog = ({
  isOpen,
  isSaving,
  onOpenChange,
  onSave,
  target,
}: ForwardingTargetEditDialogProps) => {
  const form = useForm<UpdateForwardingTargetFormValues>({
    defaultValues: {
      enabled: target.enabled,
      maxAttempts: target.maxAttempts,
      name: target.name,
      url: target.url,
    },
    resolver: zodResolver(updateForwardingTargetFormSchema),
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSave(values);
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
            <Button disabled={isSaving} type="submit">
              {isSaving ? "Saving..." : "Save changes"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export const ForwardingTargetsPanel = ({
  projectId,
  variant,
}: ForwardingTargetsPanelProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const createForm = useForm<CreateForwardingTargetFormValues>({
    defaultValues: {
      maxAttempts: 3,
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
  const activeCliListeners = useQuery({
    ...trpc.forwardingTargets.listCliListenersByProject.queryOptions({
      projectId,
    }),
    refetchInterval: 2000,
  });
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
  const [savingTargetId, setSavingTargetId] = useState<string | null>(null);
  const [deletingTargetId, setDeletingTargetId] = useState<string | null>(null);
  const [togglingTargetId, setTogglingTargetId] = useState<string | null>(null);
  const [editingTargetId, setEditingTargetId] = useState<string | null>(null);
  const [confirmDeleteTargetId, setConfirmDeleteTargetId] = useState<
    string | null
  >(null);

  const handleCreateSubmit = createForm.handleSubmit(async (values) => {
    await createTarget.mutateAsync({
      maxAttempts: values.maxAttempts,
      name: values.name,
      projectId,
      url: values.url,
    });

    createForm.reset({
      maxAttempts: 3,
      name: "",
      url: "",
    });
  });

  const handleDeleteTarget = async (targetId: string) => {
    setDeletingTargetId(targetId);
    try {
      await deleteTarget.mutateAsync({
        projectId,
        targetId,
      });
      if (editingTargetId === targetId) {
        setEditingTargetId(null);
      }
    } finally {
      setDeletingTargetId(null);
    }
  };

  const handleSaveTarget = async (
    targetId: string,
    values: UpdateForwardingTargetFormValues,
  ) => {
    setSavingTargetId(targetId);
    try {
      await updateTarget.mutateAsync({
        enabled: values.enabled,
        maxAttempts: values.maxAttempts,
        name: values.name,
        projectId,
        targetId,
        url: values.url,
      });
    } finally {
      setSavingTargetId(null);
    }
  };

  const handleToggleTargetEnabled = async (
    target: ForwardingTarget,
    nextEnabled: boolean,
  ) => {
    setTogglingTargetId(target.id);
    try {
      await updateTarget.mutateAsync({
        enabled: nextEnabled,
        maxAttempts: target.maxAttempts,
        name: target.name,
        projectId,
        targetId: target.id,
        url: target.url,
      });
    } finally {
      setTogglingTargetId(null);
    }
  };

  const editingTarget =
    targets.data?.find((target) => target.id === editingTargetId) ?? null;
  const targetPendingDelete =
    targets.data?.find((target) => target.id === confirmDeleteTargetId) ?? null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <h3 className="font-medium text-foreground">Forwarding targets</h3>
        <p className="text-sm text-muted-foreground">
          Add URLs to forward captured events to your systems.
        </p>
      </div>

      <Card className="border-border/70 bg-muted/20">
        <CardContent className="flex flex-col gap-3 pt-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            CLI quick start
          </p>
          <div className="flex flex-col gap-2">
            <p className="text-sm text-foreground">
              Authenticate your CLI session
            </p>
            <pre className="m-0 overflow-x-auto rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground">
              yawr login
            </pre>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm text-foreground">
              Listen for this project and forward to your local app
            </p>
            <pre className="m-0 overflow-x-auto rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground">
              {`yawr listen --project ${projectId} --port 3001`}
            </pre>
          </div>
          <p className="text-xs text-muted-foreground">
            Use the same local URL as a target, for example
            <span className="font-mono text-foreground">
              {" "}
              http://127.0.0.1:3001
            </span>
            .
          </p>
        </CardContent>
      </Card>

      {activeCliListeners.data && activeCliListeners.data.length > 0 ? (
        <Card className="border-border/70 bg-muted/20">
          <CardContent className="flex flex-col gap-3 pt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              Active CLI listeners
            </p>
            {activeCliListeners.data.map((listener) => (
              <div
                className="flex flex-col gap-1 rounded-md border border-border bg-background px-3 py-2"
                key={listener.id}
              >
                <p className="text-sm text-foreground">
                  {listener.forwardTo ?? "No local forwarding URL provided"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Connected at{" "}
                  {new Date(listener.connectedAt).toLocaleTimeString()}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardContent className="pt-4">
          <Form {...createForm}>
            <form className="flex flex-col gap-3" onSubmit={handleCreateSubmit}>
              <div className="grid gap-3 sm:grid-cols-2">
                <FormField
                  control={createForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Name</FormLabel>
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
                        How many times to retry delivery before marking failed.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Destination URL</FormLabel>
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
              <Button disabled={createTarget.isPending} size="sm" type="submit">
                {createTarget.isPending ? "Adding..." : "Add target"}
              </Button>
              <MutationError>{createTarget.error?.message}</MutationError>
            </form>
          </Form>
        </CardContent>
      </Card>

      {targets.isPending ? (
        <p className="text-sm text-muted-foreground">Loading targets...</p>
      ) : null}

      {targets.data?.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-center">
            <p className="text-sm text-muted-foreground">
              No forwarding targets configured.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {variant === "cards" ? (
        <div className="flex flex-col gap-3">
          {targets.data?.map((target) => (
            <ForwardingTargetCard
              isDeleting={deletingTargetId === target.id}
              isSaving={savingTargetId === target.id}
              isTogglingEnabled={togglingTargetId === target.id}
              key={target.id}
              onDelete={async () => {
                setConfirmDeleteTargetId(target.id);
              }}
              onSave={async (values) => {
                await handleSaveTarget(target.id, values);
              }}
              onToggleEnabled={async (values) => {
                await handleSaveTarget(target.id, values);
              }}
              target={target}
            />
          ))}
        </div>
      ) : null}

      {variant === "table" && targets.data && targets.data.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse">
                <thead>
                  <tr className="border-b border-border/60 bg-muted/40 text-left">
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Name
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      URL
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Retries
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Enabled
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {targets.data.map((target) => (
                    <ForwardingTargetTableRow
                      isDeleting={deletingTargetId === target.id}
                      isTogglingEnabled={togglingTargetId === target.id}
                      key={target.id}
                      onDelete={async () => {
                        setConfirmDeleteTargetId(target.id);
                      }}
                      onEdit={() => {
                        setEditingTargetId(target.id);
                      }}
                      onToggleEnabled={async (nextEnabled) => {
                        await handleToggleTargetEnabled(target, nextEnabled);
                      }}
                      target={target}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {editingTarget ? (
        <ForwardingTargetEditDialog
          isOpen={editingTargetId === editingTarget.id}
          isSaving={savingTargetId === editingTarget.id}
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setEditingTargetId(null);
            }
          }}
          onSave={async (values) => {
            await handleSaveTarget(editingTarget.id, values);
          }}
          target={editingTarget}
        />
      ) : null}

      <AlertDialog
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setConfirmDeleteTargetId(null);
          }
        }}
        open={confirmDeleteTargetId !== null}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete forwarding target</AlertDialogTitle>
            <AlertDialogDescription>
              {targetPendingDelete
                ? `Delete "${targetPendingDelete.name}"? This action cannot be undone.`
                : "Delete this forwarding target? This action cannot be undone."}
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
                disabled={
                  confirmDeleteTargetId === null || deleteTarget.isPending
                }
                onClick={() => {
                  if (confirmDeleteTargetId === null) {
                    return;
                  }
                  void handleDeleteTarget(confirmDeleteTargetId);
                  setConfirmDeleteTargetId(null);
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

      <MutationError>{updateTarget.error?.message}</MutationError>
      <MutationError>{deleteTarget.error?.message}</MutationError>
    </div>
  );
};
