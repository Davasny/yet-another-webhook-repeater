import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type CommandSnippetProps = {
  command: string;
} & ComponentProps<"pre">;

export const CommandSnippet = ({
  className,
  command,
  ...rest
}: CommandSnippetProps) => {
  return (
    <pre
      className={cn(
        "m-0 overflow-x-auto rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground",
        className,
      )}
      {...rest}
    >
      {command}
    </pre>
  );
};
