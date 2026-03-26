import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/features/auth/lib/auth";
import { getBrowserSessionFromHeaders } from "@/features/auth/lib/get-browser-session-from-headers";
import { getRequestOrganizationAccess } from "@/features/auth/lib/get-request-organization-access";
import {
  findCliAccessibleProject,
  getCliAccessibleWebhookEvent,
  listCliAccessibleProjects,
  registerCliForwardingTarget,
} from "@/features/cli-devices/lib/device-auth";
import { memberTable } from "@/lib/db/auth-schema";
import { db } from "@/lib/db/client";
import { createNextHonoHandler } from "@/lib/hono/create-next-hono-handler";

const approveAuthRequestSchema = z.object({
  organizationId: z.string().min(1).max(200),
  userCode: z.string().min(1).max(20),
});

const registerForwardingTargetSchema = z.object({
  deviceHostname: z.string().min(1).max(200),
  forwardTo: z.string().url(),
  maxAttempts: z.coerce.number().int().min(1).max(5).default(3),
  projectId: z.string().min(1).max(200),
});

const handler = createNextHonoHandler((app) => {
  app.post("/cli/device/approve", async (context) => {
    const session = await getBrowserSessionFromHeaders(context.req.raw.headers);

    if (!session) {
      return context.json({ message: "Unauthorized." }, 401);
    }

    const body = await context.req.json();
    const parsedBody = approveAuthRequestSchema.safeParse(body);

    if (!parsedBody.success) {
      return context.json({ message: "Invalid approval payload." }, 400);
    }

    const membership = await db.query.member.findFirst({
      where: and(
        eq(memberTable.organizationId, parsedBody.data.organizationId),
        eq(memberTable.userId, session.user.id),
      ),
    });

    if (!membership) {
      return context.json({ message: "forbidden" }, 403);
    }

    await auth.api.setActiveOrganization({
      headers: context.req.raw.headers,
      body: {
        organizationId: parsedBody.data.organizationId,
      },
    });

    const approvalResponse = await auth.api
      .deviceApprove({
        body: {
          userCode: parsedBody.data.userCode.toUpperCase(),
        },
        headers: context.req.raw.headers,
      })
      .catch(() => null);

    const result = {
      ok: Boolean(approvalResponse),
      reason: "unknown" as const,
    };

    if (!result.ok) {
      return context.json({ message: result.reason }, 400);
    }

    return context.json({ approved: true });
  });

  app.get("/cli/device/projects", async (context) => {
    const access = await getRequestOrganizationAccess(context.req.raw.headers);

    if (!access?.organization) {
      return context.json({ message: "Unauthorized." }, 401);
    }

    const projects = await listCliAccessibleProjects(access.organization.id);

    return context.json({
      organization: access.organization,
      projects,
    });
  });

  app.get("/cli/device/projects/:selector", async (context) => {
    const access = await getRequestOrganizationAccess(context.req.raw.headers);

    if (!access?.organization) {
      return context.json({ message: "Unauthorized." }, 401);
    }

    const selector = context.req.param("selector");

    if (!selector) {
      return context.json({ message: "Project selector is required." }, 400);
    }

    const project = await findCliAccessibleProject({
      organizationId: access.organization.id,
      selector,
    });

    if (!project) {
      return context.json({ message: "Project not found." }, 404);
    }

    return context.json(project);
  });

  app.get("/cli/device/events/:eventId", async (context) => {
    const access = await getRequestOrganizationAccess(context.req.raw.headers);

    if (!access?.organization) {
      return context.json({ message: "Unauthorized." }, 401);
    }

    const projectId = context.req.query("projectId");
    const eventId = context.req.param("eventId");

    if (!projectId || !eventId) {
      return context.json(
        { message: "Project id and event id are required." },
        400,
      );
    }

    const event = await getCliAccessibleWebhookEvent({
      eventId,
      organizationId: access.organization.id,
      projectId,
    });

    if (!event) {
      return context.json({ message: "Event not found." }, 404);
    }

    return context.json({
      ...event,
      receivedAt: event.receivedAt.toISOString(),
    });
  });

  app.post("/cli/device/forwarding-targets", async (context) => {
    const access = await getRequestOrganizationAccess(context.req.raw.headers);

    if (!access?.organization) {
      return context.json({ message: "Unauthorized." }, 401);
    }

    const body = await context.req.json();
    const parsedBody = registerForwardingTargetSchema.safeParse(body);

    if (!parsedBody.success) {
      return context.json(
        { message: "Invalid forwarding target payload." },
        400,
      );
    }

    const target = await registerCliForwardingTarget({
      deviceHostname: parsedBody.data.deviceHostname,
      forwardTo: parsedBody.data.forwardTo,
      maxAttempts: parsedBody.data.maxAttempts,
      organizationId: access.organization.id,
      projectId: parsedBody.data.projectId,
    });

    if (!target) {
      return context.json({ message: "Project not found." }, 404);
    }

    return context.json({
      target,
    });
  });

  app.delete("/cli/device/session", async (context) => {
    const session = await auth.api.getSession({
      headers: context.req.raw.headers,
    });

    if (!session) {
      return context.json({ revoked: false });
    }

    await auth.api.signOut({
      headers: context.req.raw.headers,
    });

    return context.json({ revoked: true });
  });

  return app;
});

export const runtime = "nodejs";

export const GET = handler;
export const POST = handler;
export const DELETE = handler;
