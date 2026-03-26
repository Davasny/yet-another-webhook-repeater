import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export const Input = ({
  className,
  type,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) => {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-2xl border border-input/80 bg-background/70 px-4 py-2 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      type={type}
      {...props}
    />
  );
};
