import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";

type PageHeaderProps = {
  actions: ReactNode;
  badge: string;
  description: string;
  eyebrow: string;
  title: string;
};

export const PageHeader = ({
  actions,
  badge,
  description,
  eyebrow,
  title,
}: PageHeaderProps) => {
  return (
    <section className="relative overflow-hidden rounded-[1.5rem] border border-border/70 bg-[linear-gradient(180deg,hsl(var(--card)),hsl(var(--card)/0.96))] px-6 py-8 shadow-sm sm:px-8 lg:px-10">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-3xl flex-col gap-4">
          <span className="text-xs font-semibold uppercase tracking-[0.32em] text-primary/80">
            {eyebrow}
          </span>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
                {title}
              </h1>
              <Badge variant="secondary">{badge}</Badge>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
              {description}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      </div>
    </section>
  );
};
