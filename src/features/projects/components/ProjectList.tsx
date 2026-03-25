"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { getProjectIngestUrl } from "@/features/projects/lib/get-project-ingest-url";
import { useTRPC } from "@/lib/trpc/TrpcReactProvider";

export const ProjectList = () => {
  const trpc = useTRPC();
  const projects = useQuery(trpc.projects.list.queryOptions());

  if (!projects.data) {
    return (
      <div className="card stack">
        <h2>Projects</h2>
        <p>Loading projects...</p>
      </div>
    );
  }

  return (
    <div className="card stack">
      <div className="stack-sm">
        <h2>Projects</h2>
        <p>Each project keeps a stable public ingest URL.</p>
      </div>
      {projects.data.length === 0 ? (
        <p>No projects yet.</p>
      ) : (
        <div className="stack-sm">
          {projects.data.map((project) => {
            return (
              <div className="card stack-sm" key={project.id}>
                <div className="stack-xs">
                  <strong>{project.name}</strong>
                  <span>{getProjectIngestUrl(project.projectKey)}</span>
                </div>
                <Link href={`/dashboard/projects/${project.id}`}>
                  Open project
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
