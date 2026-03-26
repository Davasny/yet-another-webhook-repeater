"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Archive, ExternalLink, KeyRound, Settings2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { Badge } from "@/components/ui/badge";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ForwardingTargetsPanel } from "@/features/forwarding-targets/components/ForwardingTargetsPanel";
import { getProjectIngestUrl } from "@/features/projects/lib/get-project-ingest-url";
import {
  type UpdateProjectInput,
  updateProjectInputSchema,
} from "@/features/projects/schemas/update-project-input-schema";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

type ProjectSettingsFormProps = {
  initialName: string;
  projectId: string;
  projectKey: string;
  signingSecret: string;
};

export const ProjectSettingsForm = ({
  initialName,
  projectId,
  projectKey,
  signingSecret,
}: ProjectSettingsFormProps) => {
  const router = useRouter();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const form = useForm<UpdateProjectInput>({
    resolver: zodResolver(updateProjectInputSchema),
    defaultValues: {
      projectId,
      name: initialName,
    },
  });
  const updateProject = useMutation(
    trpc.projects.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
        router.refresh();
      },
      onError: (error) => {
        form.setError("name", {
          message: error.message,
        });
      },
    }),
  );
  const archiveProject = useMutation(
    trpc.projects.archive.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
        router.push("/dashboard");
        router.refresh();
      },
    }),
  );

  const handleSubmit = form.handleSubmit(async (values) => {
    await updateProject.mutateAsync(values);
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Settings2 className="size-5" />
            </div>
            <div className="flex flex-col gap-1">
              <CardTitle>Project settings</CardTitle>
              <CardDescription>
                Rename the project without changing its public ingest identity.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        id="project-settings-name"
                        type="text"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button disabled={updateProject.isPending} type="submit">
                {updateProject.isPending ? "Saving..." : "Save changes"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <div className="grid gap-6">
        <Card className="border-primary/15 bg-primary/5">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-2">
                <Badge className="w-fit" variant="secondary">
                  Public ingest endpoint
                </Badge>
                <CardTitle>Webhook endpoint</CardTitle>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href={`/dashboard/projects/${projectId}/events`}>
                  Open event explorer
                  <ExternalLink />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="rounded-[1.25rem] border border-primary/15 bg-background/60 px-4 py-3 font-mono text-sm text-foreground">
              {getProjectIngestUrl(projectKey)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
                <KeyRound className="size-5" />
              </div>
              <div className="flex flex-col gap-1">
                <CardTitle>Signing secret</CardTitle>
                <CardDescription>
                  Keep this safe when validating incoming signatures.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-[1.25rem] border border-border/70 bg-background/40 px-4 py-3 font-mono text-sm text-foreground">
              {signingSecret}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <Archive className="size-5" />
              </div>
              <div className="flex flex-col gap-1">
                <CardTitle>Archive project</CardTitle>
                <CardDescription>
                  Retire this endpoint from the active workspace.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button
              disabled={archiveProject.isPending}
              onClick={() => archiveProject.mutate({ projectId })}
              type="button"
              variant="destructive"
            >
              {archiveProject.isPending ? "Archiving..." : "Archive project"}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="xl:col-span-2">
        <ForwardingTargetsPanel projectId={projectId} variant="table" />
      </div>
    </div>
  );
};
