import { JsonViewer } from "@/components/ui/json-viewer/json-viewer";

type EventHeadersViewerProps = {
  headers: Record<string, string>;
};

export const EventHeadersViewer = ({ headers }: EventHeadersViewerProps) => {
  return (
    <JsonViewer
      className="max-h-[28rem]"
      content={JSON.stringify(headers, null, 2)}
    />
  );
};
