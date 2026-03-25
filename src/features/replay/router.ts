import { TRPCError } from "@trpc/server";
import { and, eq, inArray } from "drizzle-orm";

import { enqueueEventDeliveries } from "@/features/deliveries/lib/enqueue-event-deliveries";
import { forwardingTargetTable } from "@/features/forwarding-targets/db";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";
import { replayRunTable } from "@/features/replay/db";
import { getReplayEligibleTargets } from "@/features/replay/lib/get-replay-eligible-targets";
import { listReplayForEventInputSchema } from "@/features/replay/schemas/list-replay-for-event-input-schema";
import { runSingleEventInputSchema } from "@/features/replay/schemas/run-single-event-input-schema";
import { webhookEventTable } from "@/features/webhook-events/db";
import { db } from "@/lib/db/client";
import { createTrpcRouter, organizationProcedure } from "@/lib/trpc/trpc";

const getReplayableEvent = async ({
  eventId,
  projectId,
}: {
  eventId: string;
  projectId: string;
}) => {
  return db.query.webhookEvent.findFirst({
    where: and(
      eq(webhookEventTable.id, eventId),
      eq(webhookEventTable.projectId, projectId),
    ),
  });
};

export const replayRouter = createTrpcRouter({
  listForEvent: organizationProcedure
    .input(listReplayForEventInputSchema)
    .query(async ({ ctx, input }) => {
      const project = await getProjectById(
        input.projectId,
        ctx.organization.id,
      );

      if (!project) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Project not found.",
        });
      }

      const event = await getReplayableEvent(input);

      if (!event) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Event not found.",
        });
      }

      const eligibleTargets = await getReplayEligibleTargets({
        organizationId: ctx.organization.id,
        projectId: input.projectId,
      });

      return {
        eligibleTargets,
      };
    }),
  runSingleEvent: organizationProcedure
    .input(runSingleEventInputSchema)
    .mutation(async ({ ctx, input }) => {
      const project = await getProjectById(
        input.projectId,
        ctx.organization.id,
      );

      if (!project) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Project not found.",
        });
      }

      const event = await getReplayableEvent(input);

      if (!event) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Event not found.",
        });
      }

      const uniqueTargetIds = Array.from(new Set(input.targetIds));
      const eligibleTargets = await db
        .select({
          id: forwardingTargetTable.id,
        })
        .from(forwardingTargetTable)
        .where(
          and(
            eq(forwardingTargetTable.organizationId, ctx.organization.id),
            eq(forwardingTargetTable.projectId, input.projectId),
            eq(forwardingTargetTable.enabled, true),
            inArray(forwardingTargetTable.id, uniqueTargetIds),
          ),
        );

      if (eligibleTargets.length !== uniqueTargetIds.length) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Replay targets must be enabled targets in this project.",
        });
      }

      const [replayRun] = await db
        .insert(replayRunTable)
        .values({
          organizationId: ctx.organization.id,
          projectId: input.projectId,
          webhookEventId: input.eventId,
          actorUserId: ctx.actor.id,
          selectedTargetIds: uniqueTargetIds,
        })
        .returning({
          id: replayRunTable.id,
          createdAt: replayRunTable.createdAt,
        });

      await enqueueEventDeliveries({
        eventId: input.eventId,
        projectId: input.projectId,
        targetIds: uniqueTargetIds,
        source: {
          replayRunId: replayRun.id,
          type: "replay",
        },
      });

      return {
        replayRunId: replayRun.id,
        targetCount: uniqueTargetIds.length,
        replayedAt: replayRun.createdAt,
      };
    }),
});
