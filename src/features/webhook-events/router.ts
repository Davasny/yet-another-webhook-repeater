import { TRPCError } from "@trpc/server";
import { and, count, desc, eq, exists, sql } from "drizzle-orm";

import { listEventDeliveries } from "@/features/deliveries/lib/list-event-deliveries";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";
import {
  webhookEventFavoriteTable,
  webhookEventTable,
} from "@/features/webhook-events/db";
import { getWebhookEventByIdInputSchema } from "@/features/webhook-events/schemas/get-webhook-event-by-id-input-schema";
import { listWebhookEventsInputSchema } from "@/features/webhook-events/schemas/list-webhook-events-input-schema";
import { db } from "@/lib/db/client";
import { createTrpcRouter, organizationProcedure } from "@/lib/trpc/trpc";

const getWebhookEventProjectFilter = ({
  favoritesOnly,
  projectId,
}: {
  favoritesOnly: boolean;
  projectId: string;
}) => {
  if (!favoritesOnly) {
    return eq(webhookEventTable.projectId, projectId);
  }

  return and(
    eq(webhookEventTable.projectId, projectId),
    exists(
      db
        .select({ id: webhookEventFavoriteTable.id })
        .from(webhookEventFavoriteTable)
        .where(
          and(
            eq(webhookEventFavoriteTable.projectId, projectId),
            eq(webhookEventFavoriteTable.webhookEventId, webhookEventTable.id),
          ),
        ),
    ),
  );
};

const getWebhookEventPayloadSearchFilter = (searchText: string) => {
  if (searchText.length === 0) {
    return null;
  }

  return sql`coalesce(${webhookEventTable.bodyParsed}::text, ${webhookEventTable.bodyRaw}) ilike ${`%${searchText}%`}`;
};

const getWebhookEventRecord = async ({
  eventId,
  projectId,
}: {
  eventId: string;
  projectId: string;
}) => {
  const [event] = await db
    .select({
      id: webhookEventTable.id,
      projectId: webhookEventTable.projectId,
      receivedAt: webhookEventTable.receivedAt,
      method: webhookEventTable.method,
      path: webhookEventTable.path,
      query: webhookEventTable.query,
      headers: webhookEventTable.headers,
      bodyRaw: webhookEventTable.bodyRaw,
      bodyParsed: webhookEventTable.bodyParsed,
      contentType: webhookEventTable.contentType,
      bodySizeBytes: webhookEventTable.bodySizeBytes,
      sourceIp: webhookEventTable.sourceIp,
      userAgent: webhookEventTable.userAgent,
      isFavorited: sql<boolean>`${webhookEventFavoriteTable.id} is not null`,
    })
    .from(webhookEventTable)
    .leftJoin(
      webhookEventFavoriteTable,
      and(
        eq(webhookEventFavoriteTable.projectId, projectId),
        eq(webhookEventFavoriteTable.webhookEventId, webhookEventTable.id),
      ),
    )
    .where(
      and(
        eq(webhookEventTable.id, eventId),
        eq(webhookEventTable.projectId, projectId),
      ),
    )
    .limit(1);

  return event;
};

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

      const projectFilter = getWebhookEventProjectFilter({
        favoritesOnly: input.favoritesOnly,
        projectId: input.projectId,
      });
      const payloadSearchFilter = getWebhookEventPayloadSearchFilter(
        input.searchText,
      );
      const whereClause = payloadSearchFilter
        ? and(projectFilter, payloadSearchFilter)
        : projectFilter;
      const offset = (input.page - 1) * input.pageSize;
      const [totalResult] = await db
        .select({
          count: count(),
        })
        .from(webhookEventTable)
        .where(whereClause);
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
          isFavorited: sql<boolean>`${webhookEventFavoriteTable.id} is not null`,
        })
        .from(webhookEventTable)
        .leftJoin(
          webhookEventFavoriteTable,
          and(
            eq(webhookEventFavoriteTable.projectId, input.projectId),
            eq(webhookEventFavoriteTable.webhookEventId, webhookEventTable.id),
          ),
        )
        .where(whereClause)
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

      const event = await getWebhookEventRecord({
        eventId: input.eventId,
        projectId: input.projectId,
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
  favorite: organizationProcedure
    .input(getWebhookEventByIdInputSchema)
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

      const event = await getWebhookEventRecord({
        eventId: input.eventId,
        projectId: input.projectId,
      });

      if (!event) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Event not found.",
        });
      }

      await db
        .insert(webhookEventFavoriteTable)
        .values({
          projectId: input.projectId,
          webhookEventId: input.eventId,
        })
        .onConflictDoNothing({
          target: [
            webhookEventFavoriteTable.projectId,
            webhookEventFavoriteTable.webhookEventId,
          ],
        });

      return {
        eventId: input.eventId,
        isFavorited: true,
      };
    }),
  unfavorite: organizationProcedure
    .input(getWebhookEventByIdInputSchema)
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

      const event = await getWebhookEventRecord({
        eventId: input.eventId,
        projectId: input.projectId,
      });

      if (!event) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Event not found.",
        });
      }

      await db
        .delete(webhookEventFavoriteTable)
        .where(
          and(
            eq(webhookEventFavoriteTable.projectId, input.projectId),
            eq(webhookEventFavoriteTable.webhookEventId, input.eventId),
          ),
        );

      return {
        eventId: input.eventId,
        isFavorited: false,
      };
    }),
});
