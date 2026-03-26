"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, RadioTower } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getProjectIngestUrl } from "@/features/projects/lib/get-project-ingest-url";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

export const ProjectList = () => {
  const trpc = useTRPC();
  const projects = useQuery(trpc.projects.list.queryOptions());

  if (!projects.data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Projects</CardTitle>
          <CardDescription>Loading projects...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-2">
            <CardTitle>Project registry</CardTitle>
            <CardDescription>
              Each project keeps a stable public ingest URL.
            </CardDescription>
          </div>
          <Badge variant="secondary">
            {projects.data.length}{" "}
            {projects.data.length === 1 ? "project" : "projects"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {projects.data.length === 0 ? (
          <div className="rounded-[1.5rem] border border-dashed border-border/80 bg-background/40 p-6 text-sm text-muted-foreground">
            No projects yet.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {projects.data.map((project) => {
              return (
                <div
                  className="rounded-[1.5rem] border border-border/70 bg-background/40 p-4"
                  key={project.id}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <RadioTower className="size-4" />
                        </div>
                        <strong className="text-lg text-foreground">
                          {project.name}
                        </strong>
                      </div>
                      <span className="truncate text-sm text-muted-foreground">
                        {getProjectIngestUrl(project.projectKey)}
                      </span>
                    </div>
                    <Button asChild className="sm:shrink-0" variant="outline">
                      <Link href={`/dashboard/projects/${project.id}`}>
                        Open project
                        <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
