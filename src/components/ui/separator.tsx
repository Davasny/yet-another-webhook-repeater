"use client";

import * as SeparatorPrimitive from "@radix-ui/react-separator";

import { cn } from "@/lib/utils";

export const Separator = ({
  className,
  decorative = true,
  orientation = "horizontal",
  ...props
}: SeparatorPrimitive.SeparatorProps) => {
  return (
    <SeparatorPrimitive.Root
      className={cn(
        "shrink-0 bg-border/70",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className,
      )}
      decorative={decorative}
      orientation={orientation}
      {...props}
    />
  );
};
