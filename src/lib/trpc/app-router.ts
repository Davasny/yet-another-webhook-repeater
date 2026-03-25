import { authRouter } from "@/features/auth/router";
import { forwardingTargetsRouter } from "@/features/forwarding-targets/router";
import { organizationsRouter } from "@/features/organizations/router";
import { projectsRouter } from "@/features/projects/router";
import { replayRouter } from "@/features/replay/router";
import { webhookEventsRouter } from "@/features/webhook-events/router";
import { createTrpcRouter } from "@/lib/trpc/trpc";

export const appRouter = createTrpcRouter({
  auth: authRouter,
  forwardingTargets: forwardingTargetsRouter,
  organizations: organizationsRouter,
  projects: projectsRouter,
  replay: replayRouter,
  webhookEvents: webhookEventsRouter,
});

export type AppRouter = typeof appRouter;
