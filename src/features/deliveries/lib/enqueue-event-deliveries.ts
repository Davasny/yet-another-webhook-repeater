import { and, eq, inArray } from "drizzle-orm";

import { deliveryTable } from "@/features/deliveries/db";
import { executeDelivery } from "@/features/deliveries/lib/execute-delivery";
import { forwardingTargetTable } from "@/features/forwarding-targets/db";
import { publishProjectDeliveryUpdated } from "@/features/realtime/lib/project-realtime-broker";
import { db } from "@/lib/db/client";
import { logger } from "@/lib/logger";

type EnqueueEventDeliveriesParams = {
  eventId: string;
  projectId: string;
  targetIds?: string[];
  source?:
    | {
        type: "live";
      }
    | {
        type: "replay";
        replayRunId: string;
      };
};

export const enqueueEventDeliveries = async ({
  eventId,
  projectId,
  source = { type: "live" },
  targetIds,
}: EnqueueEventDeliveriesParams) => {
  const targets = await db
    .select({
      id: forwardingTargetTable.id,
    })
    .from(forwardingTargetTable)
    .where(
      and(
        eq(forwardingTargetTable.projectId, projectId),
        eq(forwardingTargetTable.enabled, true),
        ...(targetIds && targetIds.length > 0
          ? [inArray(forwardingTargetTable.id, targetIds)]
          : []),
      ),
    );

  if (targets.length === 0) {
    return;
  }

  const deliveries = await db
    .insert(deliveryTable)
    .values(
      targets.map((target) => ({
        webhookEventId: eventId,
        forwardingTargetId: target.id,
        source: source.type,
        replayRunId: source.type === "replay" ? source.replayRunId : null,
        status: "pending" as const,
      })),
    )
    .returning({
      id: deliveryTable.id,
      forwardingTargetId: deliveryTable.forwardingTargetId,
      source: deliveryTable.source,
    });

  const createdAt = new Date();

  for (const delivery of deliveries) {
    publishProjectDeliveryUpdated({
      deliveryId: delivery.id,
      eventId,
      projectId,
      source: delivery.source,
      status: "pending",
      updatedAt: createdAt,
    });
  }

  await Promise.allSettled(
    deliveries.map(async (delivery) => {
      try {
        await executeDelivery({
          deliveryId: delivery.id,
          eventId,
          forwardingTargetId: delivery.forwardingTargetId,
        });
      } catch (error) {
        logger.error(
          {
            deliveryId: delivery.id,
            error,
            eventId,
            forwardingTargetId: delivery.forwardingTargetId,
            source: source.type,
          },
          "Failed to execute delivery.",
        );
      }
    }),
  );
};
