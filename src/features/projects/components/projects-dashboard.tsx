"use client";

import { Badge } from "@/components/ui/badge";
import { CreateProjectForm } from "@/features/projects/components/create-project-form";
import { ProjectList } from "@/features/projects/components/project-list";

export const ProjectsDashboard = () => {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-lg font-medium tracking-tight text-foreground">
            Projects
          </h2>
          <p className="text-sm text-muted-foreground">
            Keep capture endpoints organized by project, then drill into events
            and delivery behavior when something breaks.
          </p>
        </div>
        <Badge variant="secondary">Active workspace</Badge>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <ProjectList />
        <CreateProjectForm />
      </div>
    </section>
  );
};
