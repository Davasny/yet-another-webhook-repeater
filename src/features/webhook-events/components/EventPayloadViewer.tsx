import { ScrollArea } from "@/components/ui/scroll-area";

type EventPayloadViewerProps = {
  bodyParsed: unknown | null;
  bodyRaw: string;
};

export const EventPayloadViewer = ({
  bodyParsed,
  bodyRaw,
}: EventPayloadViewerProps) => {
  const content = bodyParsed ? JSON.stringify(bodyParsed, null, 2) : bodyRaw;

  return (
    <ScrollArea className="max-h-[32rem] rounded-[1.5rem] border border-border/70 bg-background/60">
      <pre className="m-0 overflow-x-auto p-4 text-sm leading-7 text-foreground">
        {content}
      </pre>
    </ScrollArea>
  );
};
