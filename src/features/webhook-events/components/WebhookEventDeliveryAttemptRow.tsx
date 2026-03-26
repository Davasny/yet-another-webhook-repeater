import { Badge } from "@/components/ui/badge";

type WebhookEventDeliveryAttemptRowProps = {
  attempt: {
    attemptNumber: number;
    durationMs: number;
    failureMessage: string | null;
    finishedAt: Date;
    id: string;
    responseBody: string | null;
    responseStatus: number | null;
    status: string;
  };
};

const formatResponseStatus = (status: number | null) => {
  return status === null ? "No HTTP response" : `HTTP ${status}`;
};

export const WebhookEventDeliveryAttemptRow = ({
  attempt,
}: WebhookEventDeliveryAttemptRowProps) => {
  return (
    <div className="flex flex-col gap-2 border-t border-border/60 px-3 py-2 first:border-t-0">
      <div className="flex flex-row items-center justify-between gap-3">
        <div className="flex flex-row items-center gap-2">
          <span className="text-sm font-medium text-foreground">
            Attempt {attempt.attemptNumber}
          </span>
          <Badge
            variant={
              attempt.status === "succeeded"
                ? "success"
                : attempt.status === "failed"
                  ? "destructive"
                  : "outline"
            }
          >
            {attempt.status}
          </Badge>
        </div>
        <span className="text-xs text-muted-foreground">
          {attempt.finishedAt.toLocaleString()}
        </span>
      </div>
      <div className="flex flex-row flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span>{formatResponseStatus(attempt.responseStatus)}</span>
        <span>{attempt.durationMs} ms</span>
      </div>
      {attempt.failureMessage ? (
        <pre className="m-0 overflow-x-auto rounded-md border border-rose-400/20 bg-rose-500/5 p-3 text-xs leading-5 text-foreground">
          {attempt.failureMessage}
        </pre>
      ) : null}
      {attempt.responseBody ? (
        <pre className="m-0 overflow-x-auto rounded-md border border-border/70 bg-background/70 p-3 text-xs leading-5 text-foreground">
          {attempt.responseBody}
        </pre>
      ) : null}
    </div>
  );
};
