import type { ReactNode } from "react";

type PublicSpotlightProps = {
  actions: ReactNode;
  badge: string;
  description: string;
  kicker: string;
  title: string;
};

const showcaseItems = [
  "Capture every webhook with searchable payload snapshots",
  "Route events through organization-aware projects and forwarding targets",
  "Replay failed deliveries without leaving the timeline",
];

export const PublicSpotlight = ({
  actions,
  badge,
  description,
  kicker,
  title,
}: PublicSpotlightProps) => {
  return (
    <div className="grid min-h-screen gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
      <section className="relative overflow-hidden rounded-md border-l-4 border-l-primary border border-border bg-card p-8 sm:p-10 lg:p-14">
        <div className="relative flex h-full flex-col justify-between gap-10">
          <div className="flex flex-col gap-5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-primary">
              {kicker}
            </span>
            <h1 className="max-w-3xl font-display text-5xl font-medium leading-none tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              {title}
            </h1>
            <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              {description}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {showcaseItems.map((item) => (
              <div
                className="rounded-md border border-border bg-muted/30 p-4 text-sm leading-6 text-foreground/90"
                key={item}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flex min-h-full items-center justify-center rounded-md border border-border bg-card p-6 sm:p-8">
        <div className="flex w-full max-w-xl flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              {badge}
            </span>
            <p className="text-sm leading-7 text-muted-foreground">
              GitHub-backed auth, live event visibility, and an interface that
              no longer looks like a server closet.
            </p>
          </div>
          {actions}
        </div>
      </section>
    </div>
  );
};
