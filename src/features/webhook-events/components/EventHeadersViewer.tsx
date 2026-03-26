import { ScrollArea } from "@/components/ui/scroll-area";

type EventHeadersViewerProps = {
  headers: Record<string, string>;
};

export const EventHeadersViewer = ({ headers }: EventHeadersViewerProps) => {
  return (
    <ScrollArea className="max-h-[28rem] rounded-[1.5rem] border border-border/70 bg-background/60">
      <pre className="m-0 overflow-x-auto p-4 text-sm leading-7 text-foreground">
        {JSON.stringify(headers, null, 2)}
      </pre>
    </ScrollArea>
  );
};
