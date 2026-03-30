import type { ReactNode } from "react";

import {
  BreadcrumbTrail,
  type BreadcrumbTrailItem,
} from "@/components/shell/breadcrumb-trail";
import { Badge } from "@/components/ui/badge";

type PageHeaderProps = {
  actions: ReactNode;
  badge: string;
  breadcrumbItems: BreadcrumbTrailItem[];
  description: string;
  eyebrow: string;
  title: string;
};

export const PageHeader = ({
  actions,
  badge,
  breadcrumbItems,
  description,
  eyebrow,
  title,
}: PageHeaderProps) => {
  return (
    <section className="border-l-4 border-l-primary rounded-md border border-border bg-card px-5 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-3xl flex-col gap-3">
          <BreadcrumbTrail items={breadcrumbItems} />
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-primary">
            {eyebrow}
          </span>
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                {title}
              </h1>
              <Badge variant="secondary">{badge}</Badge>
            </div>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      </div>
    </section>
  );
};
