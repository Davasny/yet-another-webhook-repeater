import { createTrpcRouter, publicProcedure } from "@/lib/trpc/trpc";

export const authRouter = createTrpcRouter({
  getSession: publicProcedure.query(({ ctx }) => {
    if (!ctx.session || !ctx.actor) {
      return {
        session: null,
        user: null,
      };
    }

    return {
      session: ctx.session.session,
      user: ctx.actor,
    };
  }),
});
