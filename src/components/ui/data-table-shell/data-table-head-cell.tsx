import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const DataTableHeadCell = ({
  className,
  ...rest
}: ComponentProps<"th">) => {
  return (
    <th
      className={cn(
        "px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground",
        className,
      )}
      {...rest}
    />
  );
};
