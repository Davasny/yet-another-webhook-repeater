import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const InfoTileLabel = ({ className, ...rest }: ComponentProps<"p">) => {
  return (
    <p
      className={cn(
        "text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground",
        className,
      )}
      {...rest}
    />
  );
};
