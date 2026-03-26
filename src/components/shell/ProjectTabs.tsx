"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

type ProjectTabsProps = {
  projectId: string;
};

const items = [
  {
    getHref: (projectId: string) => `/dashboard/projects/${projectId}`,
    label: "Overview",
    match: /^\/dashboard\/projects\/[^/]+$/,
  },
  {
    getHref: (projectId: string) => `/dashboard/projects/${projectId}/events`,
    label: "Events",
    match: /\/dashboard\/projects\/[^/]+\/events/,
  },
];

export const ProjectTabs = ({ projectId }: ProjectTabsProps) => {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap gap-2 rounded-full border border-border/70 bg-secondary/60 p-1">
      {items.map((item) => {
        const isActive = item.match.test(pathname);

        return (
          <Link
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition",
              isActive
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
            )}
            href={item.getHref(projectId)}
            key={item.label}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
};
