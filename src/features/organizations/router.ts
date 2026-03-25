import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";

import { auth } from "@/features/auth/lib/auth";
import { createOrganizationForUser } from "@/features/organizations/lib/create-organization-for-user";
import { getUserMemberships } from "@/features/organizations/lib/get-user-memberships";
import { createOrganizationInputSchema } from "@/features/organizations/schemas/create-organization-input-schema";
import { setCurrentOrganizationInputSchema } from "@/features/organizations/schemas/set-current-organization-input-schema";
import { memberTable } from "@/lib/db/auth-schema";
import { db } from "@/lib/db/client";
import { createTrpcRouter, protectedProcedure } from "@/lib/trpc/trpc";

export const organizationsRouter = createTrpcRouter({
  create: protectedProcedure
    .input(createOrganizationInputSchema)
    .mutation(async ({ ctx, input }) => {
      const organization = await createOrganizationForUser(
        ctx.headers,
        ctx.actor.id,
        input,
      );

      await auth.api.setActiveOrganization({
        headers: ctx.headers,
        body: {
          organizationId: organization.id,
        },
      });

      return organization;
    }),
  list: protectedProcedure.query(async ({ ctx }) => {
    const memberships = await getUserMemberships(ctx.actor.id);

    return memberships.map((membership) => {
      return {
        id: membership.organizationId,
        name: membership.organizationName,
        slug: membership.organizationSlug,
        role: membership.role,
        isCurrent: membership.organizationId === ctx.organization?.id,
      };
    });
  }),
  getCurrent: protectedProcedure.query(({ ctx }) => {
    return {
      membership: ctx.membership,
      organization: ctx.organization,
    };
  }),
  setCurrent: protectedProcedure
    .input(setCurrentOrganizationInputSchema)
    .mutation(async ({ ctx, input }) => {
      const membership = await db.query.member.findFirst({
        where: and(
          eq(memberTable.organizationId, input.organizationId),
          eq(memberTable.userId, ctx.actor.id),
        ),
      });

      if (!membership) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You do not have access to that organization.",
        });
      }

      await auth.api.setActiveOrganization({
        headers: ctx.headers,
        body: {
          organizationId: input.organizationId,
        },
      });

      return {
        organizationId: input.organizationId,
      };
    }),
});
