import { TRPCError } from "@trpc/server";
import { and, asc, eq, isNull } from "drizzle-orm";

import { projectTable } from "@/features/projects/db";
import { createProjectKey } from "@/features/projects/lib/create-project-key";
import { createProjectSigningSecret } from "@/features/projects/lib/create-project-signing-secret";
import { createProjectSlug } from "@/features/projects/lib/create-project-slug";
import { createProjectInputSchema } from "@/features/projects/schemas/create-project-input-schema";
import { projectIdInputSchema } from "@/features/projects/schemas/project-id-input-schema";
import { updateProjectInputSchema } from "@/features/projects/schemas/update-project-input-schema";
import { db } from "@/lib/db/client";
import { createTrpcRouter, organizationProcedure } from "@/lib/trpc/trpc";

export const projectsRouter = createTrpcRouter({
  create: organizationProcedure
    .input(createProjectInputSchema)
    .mutation(async ({ ctx, input }) => {
      const slugSuffix = createProjectKey().slice(-8);
      const [project] = await db
        .insert(projectTable)
        .values({
          organizationId: ctx.organization.id,
          name: input.name,
          slug: createProjectSlug(input.name, slugSuffix),
          projectKey: createProjectKey(),
          signingSecret: createProjectSigningSecret(),
        })
        .returning();

      return project;
    }),
  list: organizationProcedure.query(async ({ ctx }) => {
    return db.query.project.findMany({
      where: and(
        eq(projectTable.organizationId, ctx.organization.id),
        isNull(projectTable.archivedAt),
      ),
      orderBy: asc(projectTable.createdAt),
    });
  }),
  getById: organizationProcedure
    .input(projectIdInputSchema)
    .query(async ({ ctx, input }) => {
      const project = await db.query.project.findFirst({
        where: and(
          eq(projectTable.id, input.projectId),
          eq(projectTable.organizationId, ctx.organization.id),
        ),
      });

      if (!project) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Project not found.",
        });
      }

      return project;
    }),
  update: organizationProcedure
    .input(updateProjectInputSchema)
    .mutation(async ({ ctx, input }) => {
      const [project] = await db
        .update(projectTable)
        .set({
          name: input.name,
          slug: createProjectSlug(input.name, input.projectId.slice(0, 8)),
        })
        .where(
          and(
            eq(projectTable.id, input.projectId),
            eq(projectTable.organizationId, ctx.organization.id),
            isNull(projectTable.archivedAt),
          ),
        )
        .returning();

      if (!project) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Project not found.",
        });
      }

      return project;
    }),
  archive: organizationProcedure
    .input(projectIdInputSchema)
    .mutation(async ({ ctx, input }) => {
      const [project] = await db
        .update(projectTable)
        .set({
          archivedAt: new Date(),
        })
        .where(
          and(
            eq(projectTable.id, input.projectId),
            eq(projectTable.organizationId, ctx.organization.id),
            isNull(projectTable.archivedAt),
          ),
        )
        .returning();

      if (!project) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Project not found.",
        });
      }

      return {
        projectId: project.id,
      };
    }),
});
