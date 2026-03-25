"use client";

import { CreateProjectForm } from "@/features/projects/components/CreateProjectForm";
import { ProjectList } from "@/features/projects/components/ProjectList";

export const ProjectsDashboard = () => {
  return (
    <div className="dashboard-grid">
      <ProjectList />
      <CreateProjectForm />
    </div>
  );
};
