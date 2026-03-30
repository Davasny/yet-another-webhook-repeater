import { JsonViewer } from "@/components/ui/json-viewer/json-viewer";

type EventPayloadViewerProps = {
  bodyParsed: unknown | null;
  bodyRaw: string;
};

export const EventPayloadViewer = ({
  bodyParsed,
  bodyRaw,
}: EventPayloadViewerProps) => {
  const content = bodyParsed ? JSON.stringify(bodyParsed, null, 2) : bodyRaw;

  return <JsonViewer className="max-h-[32rem]" content={content} />;
};
