import { TRPCError } from "@trpc/server";
import { and, count, desc, eq, sql } from "drizzle-orm";

import { listEventDeliveries } from "@/features/deliveries/lib/list-event-deliveries";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";
import { webhookEventTable } from "@/features/webhook-events/db";
import { getWebhookEventByIdInputSchema } from "@/features/webhook-events/schemas/get-webhook-event-by-id-input-schema";
import { listWebhookEventsInputSchema } from "@/features/webhook-events/schemas/list-webhook-events-input-schema";
import { db } from "@/lib/db/client";
import { createTrpcRouter, organizationProcedure } from "@/lib/trpc/trpc";

export const webhookEventsRouter = createTrpcRouter({
  list: organizationProcedure
    .input(listWebhookEventsInputSchema)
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

      const offset = (input.page - 1) * input.pageSize;
      const [totalResult] = await db
        .select({
          count: count(),
        })
        .from(webhookEventTable)
        .where(eq(webhookEventTable.projectId, input.projectId));
      const events = await db
        .select({
          id: webhookEventTable.id,
          receivedAt: webhookEventTable.receivedAt,
          method: webhookEventTable.method,
          path: webhookEventTable.path,
          query: webhookEventTable.query,
          contentType: webhookEventTable.contentType,
          bodySizeBytes: webhookEventTable.bodySizeBytes,
          userAgent: webhookEventTable.userAgent,
          bodyPreview: sql<string>`left(${webhookEventTable.bodyRaw}, 200)`,
        })
        .from(webhookEventTable)
        .where(eq(webhookEventTable.projectId, input.projectId))
        .orderBy(desc(webhookEventTable.receivedAt))
        .limit(input.pageSize)
        .offset(offset);

      return {
        events,
        page: input.page,
        pageSize: input.pageSize,
        totalCount: totalResult?.count ?? 0,
      };
    }),
  getById: organizationProcedure
    .input(getWebhookEventByIdInputSchema)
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

      const event = await db.query.webhookEvent.findFirst({
        where: and(
          eq(webhookEventTable.id, input.eventId),
          eq(webhookEventTable.projectId, input.projectId),
        ),
      });

      if (!event) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Event not found.",
        });
      }

      const deliveries = await listEventDeliveries({
        eventId: input.eventId,
        projectId: input.projectId,
      });

      return {
        ...event,
        deliveries,
      };
    }),
});
