import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const FormErrorMessage = ({
  className,
  ...rest
}: ComponentProps<"p">) => {
  return (
    <p
      className={cn("text-sm font-medium text-destructive", className)}
      {...rest}
    />
  );
};
