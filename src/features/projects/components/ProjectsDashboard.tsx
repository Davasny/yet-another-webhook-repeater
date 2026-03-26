"use client";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreateProjectForm } from "@/features/projects/components/CreateProjectForm";
import { ProjectList } from "@/features/projects/components/ProjectList";

export const ProjectsDashboard = () => {
  return (
    <section className="flex flex-col gap-6">
      <Card className="border-primary/15 bg-primary/5">
        <CardHeader>
          <CardTitle>Projects</CardTitle>
          <CardDescription>
            Keep capture endpoints organized by project, then drill into events
            and delivery behavior when something breaks.
          </CardDescription>
        </CardHeader>
      </Card>
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <ProjectList />
        <CreateProjectForm />
      </div>
    </section>
  );
};
