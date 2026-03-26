"use client";

import { useState } from "react";

import {
  type WebhookEventDelivery,
  WebhookEventDeliveryRow,
} from "@/features/webhook-events/components/WebhookEventDeliveryRow";

type WebhookEventDeliveriesPanelProps = {
  deliveries: WebhookEventDelivery[];
};

export const WebhookEventDeliveriesPanel = ({
  deliveries,
}: WebhookEventDeliveriesPanelProps) => {
  const [expandedDeliveryIds, setExpandedDeliveryIds] = useState<string[]>([]);

  const toggleDelivery = (deliveryId: string) => {
    setExpandedDeliveryIds((currentExpandedIds) => {
      return currentExpandedIds.includes(deliveryId)
        ? currentExpandedIds.filter((currentExpandedId) => {
            return currentExpandedId !== deliveryId;
          })
        : [...currentExpandedIds, deliveryId];
    });
  };

  return deliveries.length === 0 ? (
    <div className="rounded-md border border-dashed border-border/80 bg-background/40 p-4 text-sm text-muted-foreground">
      No enabled forwarding targets were configured for this event.
    </div>
  ) : (
    <div className="overflow-x-auto rounded-md border border-border/70 bg-background/30">
      <table className="w-full min-w-[56rem] border-collapse text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2 font-medium">Target</th>
            <th className="px-3 py-2 font-medium">Origin</th>
            <th className="px-3 py-2 font-medium">Response</th>
            <th className="px-3 py-2 font-medium">Attempts</th>
            <th className="px-3 py-2 font-medium text-right">Details</th>
          </tr>
        </thead>
        <tbody>
          {deliveries.map((delivery) => (
            <WebhookEventDeliveryRow
              delivery={delivery}
              isExpanded={expandedDeliveryIds.includes(delivery.id)}
              key={delivery.id}
              onToggle={() => toggleDelivery(delivery.id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
