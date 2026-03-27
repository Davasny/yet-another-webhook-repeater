import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";

import { isOrganizationOwnerRole } from "@/features/organizations/lib/is-organization-owner-role";
import type { TrpcContext } from "@/lib/trpc/create-context";

const t = initTRPC.context<TrpcContext>().create({
  errorFormatter({ shape }) {
    return {
      ...shape,
      message: shape.code === -32603 ? "Internal server error." : shape.message,
    };
  },
  transformer: superjson,
});

export const createTrpcRouter = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = publicProcedure.use(({ ctx, next }) => {
  if (!ctx.session || !ctx.actor) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "You must be signed in to access this resource.",
    });
  }

  return next({
    ctx: {
      ...ctx,
      actor: ctx.actor,
      session: ctx.session,
    },
  });
});

export const organizationProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!ctx.organization || !ctx.membership) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "No organization context is available for this request.",
    });
  }

  return next({
    ctx: {
      ...ctx,
      organization: ctx.organization,
      membership: ctx.membership,
    },
  });
});

export const organizationAdminProcedure = organizationProcedure.use(
  ({ ctx, next }) => {
    if (!isOrganizationOwnerRole(ctx.membership.role)) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only owners can perform this action.",
      });
    }

    return next({
      ctx: {
        ...ctx,
        membership: ctx.membership,
        organization: ctx.organization,
      },
    });
  },
);
