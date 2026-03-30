import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const InfoTile = ({ className, ...rest }: ComponentProps<"div">) => {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border/70 bg-background/40 p-4 text-sm text-muted-foreground",
        className,
      )}
      {...rest}
    />
  );
};
