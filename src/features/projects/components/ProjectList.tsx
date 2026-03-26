"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, RadioTower } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getProjectIngestUrl } from "@/features/projects/lib/get-project-ingest-url";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

export const ProjectList = () => {
  const trpc = useTRPC();
  const projects = useQuery(trpc.projects.list.queryOptions());

  if (!projects.data) {
    return (
      <Card className="p-5">
        <p className="text-sm text-muted-foreground">Loading projects...</p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-border bg-muted/30 px-5 py-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Project registry
        </span>
        <span className="text-xs text-muted-foreground">
          {projects.data.length}{" "}
          {projects.data.length === 1 ? "project" : "projects"}
        </span>
      </div>
      {projects.data.length === 0 ? (
        <div className="flex items-center justify-center border-b border-border px-5 py-12">
          <p className="text-sm text-muted-foreground">
            No projects yet. Create one to get started.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {projects.data.map((project) => {
            const ingestUrl = getProjectIngestUrl(project.projectKey);
            return (
              <div
                className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-muted/30"
                key={project.id}
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <RadioTower className="size-3.5" />
                    </div>
                    <span className="font-medium text-foreground">
                      {project.name}
                    </span>
                  </div>
                  <span className="truncate font-mono text-xs text-muted-foreground">
                    {ingestUrl}
                  </span>
                </div>
                <Button
                  asChild
                  className="shrink-0"
                  size="sm"
                  variant="outline"
                >
                  <Link href={`/dashboard/projects/${project.id}`}>
                    Open
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
