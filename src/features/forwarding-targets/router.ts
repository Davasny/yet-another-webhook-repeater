import { TRPCError } from "@trpc/server";
import { and, asc, eq } from "drizzle-orm";

import { forwardingTargetTable } from "@/features/forwarding-targets/db";
import { createForwardingTargetInputSchema } from "@/features/forwarding-targets/schemas/create-forwarding-target-input-schema";
import { deleteForwardingTargetInputSchema } from "@/features/forwarding-targets/schemas/delete-forwarding-target-input-schema";
import { updateForwardingTargetInputSchema } from "@/features/forwarding-targets/schemas/update-forwarding-target-input-schema";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";
import { projectIdInputSchema } from "@/features/projects/schemas/project-id-input-schema";
import { listProjectRealtimeConnections } from "@/features/realtime/lib/project-realtime-broker";
import { db } from "@/lib/db/client";
import { createTrpcRouter, organizationProcedure } from "@/lib/trpc/trpc";

export const forwardingTargetsRouter = createTrpcRouter({
  listByProject: organizationProcedure
    .input(projectIdInputSchema)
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

      return db
        .select({
          id: forwardingTargetTable.id,
          name: forwardingTargetTable.name,
          url: forwardingTargetTable.url,
          maxAttempts: forwardingTargetTable.maxAttempts,
          enabled: forwardingTargetTable.enabled,
          targetType: forwardingTargetTable.targetType,
          createdAt: forwardingTargetTable.createdAt,
          updatedAt: forwardingTargetTable.updatedAt,
        })
        .from(forwardingTargetTable)
        .where(
          and(
            eq(forwardingTargetTable.organizationId, ctx.organization.id),
            eq(forwardingTargetTable.projectId, input.projectId),
          ),
        )
        .orderBy(asc(forwardingTargetTable.createdAt));
    }),
  listCliListenersByProject: organizationProcedure
    .input(projectIdInputSchema)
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

      return listProjectRealtimeConnections(input.projectId)
        .filter((connection) => connection.source === "cli")
        .sort((left, right) =>
          left.connectedAt.localeCompare(right.connectedAt),
        );
    }),
  create: organizationProcedure
    .input(createForwardingTargetInputSchema)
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

      const [target] = await db
        .insert(forwardingTargetTable)
        .values({
          organizationId: ctx.organization.id,
          projectId: input.projectId,
          name: input.name,
          targetType: "http",
          url: input.url,
          maxAttempts: input.maxAttempts,
          enabled: true,
        })
        .returning();

      return target;
    }),
  update: organizationProcedure
    .input(updateForwardingTargetInputSchema)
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

      const [target] = await db
        .update(forwardingTargetTable)
        .set({
          name: input.name,
          url: input.url,
          maxAttempts: input.maxAttempts,
          enabled: input.enabled,
        })
        .where(
          and(
            eq(forwardingTargetTable.id, input.targetId),
            eq(forwardingTargetTable.organizationId, ctx.organization.id),
            eq(forwardingTargetTable.projectId, input.projectId),
          ),
        )
        .returning();

      if (!target) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Forwarding target not found.",
        });
      }

      return target;
    }),
  delete: organizationProcedure
    .input(deleteForwardingTargetInputSchema)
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

      const [target] = await db
        .delete(forwardingTargetTable)
        .where(
          and(
            eq(forwardingTargetTable.id, input.targetId),
            eq(forwardingTargetTable.organizationId, ctx.organization.id),
            eq(forwardingTargetTable.projectId, input.projectId),
          ),
        )
        .returning({
          id: forwardingTargetTable.id,
        });

      if (!target) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Forwarding target not found.",
        });
      }

      return {
        targetId: target.id,
      };
    }),
});
