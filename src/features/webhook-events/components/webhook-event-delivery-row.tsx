import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WebhookEventDeliveryAttemptRow } from "@/features/webhook-events/components/webhook-event-delivery-attempt-row";

export type WebhookEventDelivery = {
  attempts: {
    attemptNumber: number;
    durationMs: number;
    failureMessage: string | null;
    finishedAt: Date;
    id: string;
    responseBody: string | null;
    responseStatus: number | null;
    status: string;
  }[];
  failureMessage: string | null;
  id: string;
  latestAttemptNumber: number;
  replayRun: {
    actorEmail: string | null;
    actorName: string | null;
    createdAt: Date | null;
  } | null;
  responseBody: string | null;
  responseStatus: number | null;
  source: "live" | "replay";
  status: string;
  target: {
    name: string;
    url: string;
  };
};

type WebhookEventDeliveryRowProps = {
  delivery: WebhookEventDelivery;
  isExpanded: boolean;
  onToggle: () => void;
};

const formatResponseStatus = (status: number | null) => {
  return status === null ? "No HTTP response" : `HTTP ${status}`;
};

const formatDeliveryOrigin = (delivery: WebhookEventDelivery) => {
  if (delivery.source === "live") {
    return "Live delivery from original event capture";
  }

  const actorLabel =
    delivery.replayRun?.actorName ||
    delivery.replayRun?.actorEmail ||
    "unknown user";
  const replayedAt = delivery.replayRun?.createdAt
    ? delivery.replayRun.createdAt.toLocaleString()
    : "unknown time";

  return `Replay by ${actorLabel} at ${replayedAt}`;
};

export const WebhookEventDeliveryRow = ({
  delivery,
  isExpanded,
  onToggle,
}: WebhookEventDeliveryRowProps) => {
  return (
    <>
      <tr className="border-t border-border/60 align-top">
        <td className="px-3 py-2 text-left align-middle">
          <Badge
            variant={
              delivery.status === "succeeded"
                ? "success"
                : delivery.status === "failed"
                  ? "destructive"
                  : "outline"
            }
          >
            {delivery.status}
          </Badge>
        </td>
        <td className="px-3 py-2 align-middle">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-foreground">
              {delivery.target.name}
            </span>
            <span className="text-xs text-muted-foreground">
              {delivery.target.url}
            </span>
          </div>
        </td>
        <td className="px-3 py-2 text-xs text-muted-foreground align-middle">
          {formatDeliveryOrigin(delivery)}
        </td>
        <td className="px-3 py-2 text-sm text-foreground align-middle">
          {formatResponseStatus(delivery.responseStatus)}
        </td>
        <td className="px-3 py-2 text-sm text-foreground align-middle">
          {delivery.latestAttemptNumber}
        </td>
        <td className="px-3 py-2 text-right align-middle">
          <Button
            aria-expanded={isExpanded}
            onClick={onToggle}
            size="sm"
            type="button"
            variant="outline"
          >
            {isExpanded ? "Hide" : "Show"}
          </Button>
        </td>
      </tr>
      {isExpanded ? (
        <tr className="border-t border-border/50 bg-background/20">
          <td className="px-3 py-3" colSpan={6}>
            <div className="flex flex-col gap-3">
              {delivery.failureMessage ? (
                <pre className="m-0 overflow-x-auto rounded-md border border-rose-400/20 bg-rose-500/5 p-3 text-xs leading-5 text-foreground">
                  {delivery.failureMessage}
                </pre>
              ) : null}
              {delivery.responseBody ? (
                <pre className="m-0 overflow-x-auto rounded-md border border-border/70 bg-background/70 p-3 text-xs leading-5 text-foreground">
                  {delivery.responseBody}
                </pre>
              ) : null}
              <section className="flex flex-col rounded-md border border-border/60 bg-background/40">
                <header className="border-b border-border/60 px-3 py-2">
                  <strong className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                    Attempt history
                  </strong>
                </header>
                <div className="flex flex-col">
                  {delivery.attempts.map((attempt) => (
                    <WebhookEventDeliveryAttemptRow
                      attempt={attempt}
                      key={attempt.id}
                    />
                  ))}
                </div>
              </section>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
};
