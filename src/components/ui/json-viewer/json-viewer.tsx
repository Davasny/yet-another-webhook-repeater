import type { ComponentProps } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

type JsonViewerProps = {
  content: string;
} & ComponentProps<typeof ScrollArea>;

export const JsonViewer = ({
  className,
  content,
  ...rest
}: JsonViewerProps) => {
  return (
    <ScrollArea
      className={cn(
        "rounded-2xl border border-border/70 bg-background/60",
        className,
      )}
      {...rest}
    >
      <pre className="m-0 overflow-x-auto p-4 text-sm leading-7 text-foreground">
        {content}
      </pre>
    </ScrollArea>
  );
};
