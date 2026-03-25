type EventHeadersViewerProps = {
  headers: Record<string, string>;
};

export const EventHeadersViewer = ({ headers }: EventHeadersViewerProps) => {
  return <pre className="code-block">{JSON.stringify(headers, null, 2)}</pre>;
};
