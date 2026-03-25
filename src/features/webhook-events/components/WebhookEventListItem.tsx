"use client";

import Link from "next/link";

type WebhookEventListItemProps = {
  bodyPreview: string;
  contentType: string | null;
  eventId: string;
  method: string;
  path: string;
  projectId: string;
  receivedAt: Date;
};

export const WebhookEventListItem = ({
  bodyPreview,
  contentType,
  eventId,
  method,
  path,
  projectId,
  receivedAt,
}: WebhookEventListItemProps) => {
  return (
    <div className="card stack-sm">
      <div className="row-between wrap-gap">
        <strong>
          {method} {path}
        </strong>
        <span>{receivedAt.toLocaleString()}</span>
      </div>
      <span>{contentType ?? "unknown content type"}</span>
      <pre className="code-block code-block-sm">
        {bodyPreview || "<empty body>"}
      </pre>
      <Link href={`/dashboard/projects/${projectId}/events/${eventId}`}>
        Inspect event
      </Link>
    </div>
  );
};
