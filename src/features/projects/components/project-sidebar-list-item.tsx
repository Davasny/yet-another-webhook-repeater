"use client";

import { RadioTower } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

type ProjectSidebarListItemProps = {
  id: string;
  name: string;
  pathname: string;
};

export const ProjectSidebarListItem = ({
  id,
  name,
  pathname,
}: ProjectSidebarListItemProps) => {
  const href = `/projects/${id}`;
  const isActive = pathname.startsWith(href);

  return (
    <Link
      className={cn(
        "flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition",
        isActive
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
      href={href}
    >
      <RadioTower className="size-3.5 shrink-0" />
      <span className="truncate">{name}</span>
    </Link>
  );
};
