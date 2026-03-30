"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CommandSnippet } from "@/components/ui/command-snippet/command-snippet";
import { DataTableHeadCell } from "@/components/ui/data-table-shell/data-table-head-cell";
import { DataTableShell } from "@/components/ui/data-table-shell/data-table-shell";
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
import {
  type CreateForwardingTargetFormValues,
  createForwardingTargetFormSchema,
} from "@/features/forwarding-targets/components/create-forwarding-target-form-schema";
import { ForwardingTargetCard } from "@/features/forwarding-targets/components/forwarding-target-card";
import { ForwardingTargetEditDialog } from "@/features/forwarding-targets/components/forwarding-target-edit-dialog";
import { ForwardingTargetTableRow } from "@/features/forwarding-targets/components/forwarding-target-table-row";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

type ForwardingTargetsPanelProps = {
  projectId: string;
  variant: "cards" | "table";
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
  const [editingTargetId, setEditingTargetId] = useState<string | null>(null);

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

  const editingTarget =
    targets.data?.find((target) => target.id === editingTargetId) ?? null;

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
            <CommandSnippet command="yawr login" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm text-foreground">
              Listen for this project and forward to your local app
            </p>
            <CommandSnippet
              command={`yawr listen --project ${projectId} --port 3001`}
            />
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
              {createTarget.error?.message ? (
                <FormErrorMessage>
                  {createTarget.error.message}
                </FormErrorMessage>
              ) : null}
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
              key={target.id}
              projectId={projectId}
              target={target}
            />
          ))}
        </div>
      ) : null}

      {variant === "table" && targets.data && targets.data.length > 0 ? (
        <DataTableShell minWidthClassName="min-w-[760px]">
          <thead>
            <tr className="border-b border-border/60 bg-muted/40 text-left">
              <DataTableHeadCell>Name</DataTableHeadCell>
              <DataTableHeadCell>URL</DataTableHeadCell>
              <DataTableHeadCell>Retries</DataTableHeadCell>
              <DataTableHeadCell>Enabled</DataTableHeadCell>
              <DataTableHeadCell>Actions</DataTableHeadCell>
            </tr>
          </thead>
          <tbody>
            {targets.data.map((target) => (
              <ForwardingTargetTableRow
                key={target.id}
                onEdit={() => {
                  setEditingTargetId(target.id);
                }}
                projectId={projectId}
                target={target}
              />
            ))}
          </tbody>
        </DataTableShell>
      ) : null}

      {editingTarget ? (
        <ForwardingTargetEditDialog
          isOpen={editingTargetId === editingTarget.id}
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setEditingTargetId(null);
            }
          }}
          projectId={projectId}
          target={editingTarget}
        />
      ) : null}
    </div>
  );
};
