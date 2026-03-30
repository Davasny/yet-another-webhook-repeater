import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const InfoTileValue = ({ className, ...rest }: ComponentProps<"p">) => {
  return <p className={cn("mt-2 text-foreground", className)} {...rest} />;
};
