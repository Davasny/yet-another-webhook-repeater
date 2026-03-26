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
      <section className="relative overflow-hidden rounded-[1.5rem] border border-border/70 bg-[linear-gradient(160deg,hsl(var(--panel-start)),hsl(var(--panel-end)))] p-8 shadow-sm sm:p-10 lg:p-14">
        <div className="relative flex h-full flex-col justify-between gap-10">
          <div className="flex flex-col gap-5">
            <span className="text-xs font-semibold uppercase tracking-[0.36em] text-primary/80">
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
                className="rounded-[1.25rem] border border-border/60 bg-background/35 p-4 text-sm leading-6 text-foreground/90"
                key={item}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flex min-h-full items-center justify-center rounded-[1.5rem] border border-border/70 bg-card/92 p-6 shadow-sm backdrop-blur-md sm:p-8">
        <div className="flex w-full max-w-xl flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.32em] text-muted-foreground">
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
