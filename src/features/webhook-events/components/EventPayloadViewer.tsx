type EventPayloadViewerProps = {
  bodyParsed: unknown | null;
  bodyRaw: string;
};

export const EventPayloadViewer = ({
  bodyParsed,
  bodyRaw,
}: EventPayloadViewerProps) => {
  const content = bodyParsed ? JSON.stringify(bodyParsed, null, 2) : bodyRaw;

  return <pre className="code-block">{content}</pre>;
};
