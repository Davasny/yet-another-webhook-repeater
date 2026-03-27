import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";

import { auth } from "@/features/auth/lib/auth";
import { countOrganizationOwnerMembers } from "@/features/organizations/lib/count-organization-owner-members";
import { createOrganizationForUser } from "@/features/organizations/lib/create-organization-for-user";
import { getUserByEmail } from "@/features/organizations/lib/get-user-by-email";
import { getUserMemberships } from "@/features/organizations/lib/get-user-memberships";
import { isOrganizationOwnerRole } from "@/features/organizations/lib/is-organization-owner-role";
import { listOrganizationMembers } from "@/features/organizations/lib/list-organization-members";
import { addOrganizationMemberInputSchema } from "@/features/organizations/schemas/add-organization-member-input-schema";
import { createOrganizationInputSchema } from "@/features/organizations/schemas/create-organization-input-schema";
import { removeOrganizationMemberInputSchema } from "@/features/organizations/schemas/remove-organization-member-input-schema";
import { setCurrentOrganizationInputSchema } from "@/features/organizations/schemas/set-current-organization-input-schema";
import { updateOrganizationInputSchema } from "@/features/organizations/schemas/update-organization-input-schema";
import { updateOrganizationMemberRoleInputSchema } from "@/features/organizations/schemas/update-organization-member-role-input-schema";
import { memberTable } from "@/lib/db/auth-schema";
import { db } from "@/lib/db/client";
import {
  createTrpcRouter,
  organizationAdminProcedure,
  organizationProcedure,
  protectedProcedure,
} from "@/lib/trpc/trpc";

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
  update: organizationAdminProcedure
    .input(updateOrganizationInputSchema)
    .mutation(async ({ ctx, input }) => {
      const organization = await auth.api.updateOrganization({
        headers: ctx.headers,
        body: {
          data: {
            name: input.name,
          },
          organizationId: ctx.organization.id,
        },
      });

      if (!organization) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update organization.",
        });
      }

      return {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
      };
    }),
  listMembers: organizationProcedure.query(async ({ ctx }) => {
    const members = await listOrganizationMembers(ctx.organization.id);

    return {
      canManageMembers: isOrganizationOwnerRole(ctx.membership.role),
      members: members.map((member) => {
        return {
          createdAt: member.createdAt,
          email: member.email,
          id: member.memberId,
          isCurrentUser: member.userId === ctx.actor.id,
          name: member.name,
          role: member.role,
        };
      }),
    };
  }),
  addMember: organizationAdminProcedure
    .input(addOrganizationMemberInputSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await getUserByEmail(input.email);

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "No user account exists for that email yet.",
        });
      }

      const existingMembership = await db.query.member.findFirst({
        where: and(
          eq(memberTable.organizationId, ctx.organization.id),
          eq(memberTable.userId, user.id),
        ),
      });

      if (existingMembership) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "That user is already a member of this organization.",
        });
      }

      await auth.api.addMember({
        body: {
          organizationId: ctx.organization.id,
          role: input.role,
          userId: user.id,
        },
        headers: ctx.headers,
      });

      return {
        email: user.email,
        userId: user.id,
      };
    }),
  updateMemberRole: organizationAdminProcedure
    .input(updateOrganizationMemberRoleInputSchema)
    .mutation(async ({ ctx, input }) => {
      const member = await db.query.member.findFirst({
        where: and(
          eq(memberTable.id, input.memberId),
          eq(memberTable.organizationId, ctx.organization.id),
        ),
      });

      if (!member) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Member not found.",
        });
      }

      const isTargetOwner = isOrganizationOwnerRole(member.role);

      if (isTargetOwner && input.role === "member") {
        const ownerCount = await countOrganizationOwnerMembers(
          ctx.organization.id,
        );

        if (ownerCount <= 1) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              "At least one owner must remain in the organization at all times.",
          });
        }
      }

      await auth.api.updateMemberRole({
        body: {
          memberId: member.id,
          organizationId: ctx.organization.id,
          role: input.role,
        },
        headers: ctx.headers,
      });

      return {
        memberId: member.id,
        role: input.role,
      };
    }),
  removeMember: organizationAdminProcedure
    .input(removeOrganizationMemberInputSchema)
    .mutation(async ({ ctx, input }) => {
      const member = await db.query.member.findFirst({
        where: and(
          eq(memberTable.id, input.memberId),
          eq(memberTable.organizationId, ctx.organization.id),
        ),
      });

      if (!member) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Member not found.",
        });
      }

      if (isOrganizationOwnerRole(member.role)) {
        const ownerCount = await countOrganizationOwnerMembers(
          ctx.organization.id,
        );

        if (ownerCount <= 1) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              "At least one owner must remain in the organization at all times.",
          });
        }
      }

      await auth.api.removeMember({
        body: {
          memberIdOrEmail: member.id,
          organizationId: ctx.organization.id,
        },
        headers: ctx.headers,
      });

      return {
        memberId: member.id,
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
