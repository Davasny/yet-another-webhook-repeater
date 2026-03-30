"use client";

import { useQuery } from "@tanstack/react-query";

import { ProjectSidebarListItem } from "@/features/projects/components/project-sidebar-list-item";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

type ProjectSidebarListProps = {
  pathname: string;
};

export const ProjectSidebarList = ({ pathname }: ProjectSidebarListProps) => {
  const trpc = useTRPC();
  const projects = useQuery(trpc.projects.list.queryOptions());

  if (!projects.data || projects.data.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-primary">
        Projects
      </span>
      <div className="flex flex-col gap-1">
        {projects.data.map((project) => (
          <ProjectSidebarListItem
            id={project.id}
            key={project.id}
            name={project.name}
            pathname={pathname}
          />
        ))}
      </div>
    </div>
  );
};
