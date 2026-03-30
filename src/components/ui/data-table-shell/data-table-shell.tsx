import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type DataTableShellProps = {
  containerClassName?: string;
  minWidthClassName: string;
} & ComponentProps<"table">;

export const DataTableShell = ({
  className,
  containerClassName,
  minWidthClassName,
  ...rest
}: DataTableShellProps) => {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-md border border-border/70 bg-background/30",
        containerClassName,
      )}
    >
      <table
        className={cn(
          "w-full border-collapse text-sm",
          minWidthClassName,
          className,
        )}
        {...rest}
      />
    </div>
  );
};
