import { z } from "zod";

import { getBrowserSessionFromHeaders } from "@/features/auth/lib/get-browser-session-from-headers";
import {
  approveCliDeviceAuthRequest,
  createCliDeviceAuthRequest,
  exchangeCliDeviceAuthRequest,
  findCliAccessibleProject,
  getCliAccessibleWebhookEvent,
  getCliDeviceSessionFromHeaders,
  listCliAccessibleProjects,
  registerCliForwardingTarget,
  revokeCliDeviceSession,
} from "@/features/cli-devices/lib/device-auth";
import { createNextHonoHandler } from "@/lib/hono/create-next-hono-handler";

const createAuthRequestSchema = z.object({
  deviceIdentifier: z.string().min(1).max(200),
  displayName: z.string().min(1).max(200),
  hostname: z.string().min(1).max(200),
  platform: z.string().min(1).max(100),
});

const exchangeAuthRequestSchema = z.object({
  deviceCode: z.string().min(1),
});

const approveAuthRequestSchema = z.object({
  organizationId: z.string().min(1).max(200),
  userCode: z.string().min(1).max(20),
});

const registerForwardingTargetSchema = z.object({
  forwardTo: z.string().url(),
  maxAttempts: z.coerce.number().int().min(1).max(5).default(3),
  projectId: z.string().min(1).max(200),
});

const handler = createNextHonoHandler((app) => {
  app.post("/cli/device/requests", async (context) => {
    const body = await context.req.json();
    const parsedBody = createAuthRequestSchema.safeParse(body);

    if (!parsedBody.success) {
      return context.json({ message: "Invalid device request payload." }, 400);
    }

    const request = await createCliDeviceAuthRequest(parsedBody.data);

    return context.json({
      deviceCode: request.deviceCode,
      expiresAt: request.expiresAt.toISOString(),
      intervalSeconds: request.intervalSeconds,
      userCode: request.userCode,
      verificationUri: request.verificationUri,
    });
  });

  app.post("/cli/device/token", async (context) => {
    const body = await context.req.json();
    const parsedBody = exchangeAuthRequestSchema.safeParse(body);

    if (!parsedBody.success) {
      return context.json({ error: "invalid_request" }, 400);
    }

    const result = await exchangeCliDeviceAuthRequest(parsedBody.data);

    if (!result.ok) {
      const status =
        result.reason === "pending"
          ? 202
          : result.reason === "invalid"
            ? 400
            : result.reason === "denied"
              ? 403
              : 401;

      return context.json({ error: result.reason }, status);
    }

    return context.json({
      accessToken: result.accessToken,
      expiresAt: result.expiresAt.toISOString(),
      organization: result.organization,
      tokenType: "Bearer",
    });
  });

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

    const result = await approveCliDeviceAuthRequest({
      organizationId: parsedBody.data.organizationId,
      userCode: parsedBody.data.userCode.toUpperCase(),
      userId: session.user.id,
    });

    if (!result.ok) {
      const status =
        result.reason === "not_found"
          ? 404
          : result.reason === "forbidden"
            ? 403
            : result.reason === "expired" || result.reason === "consumed"
              ? 409
              : 400;

      return context.json({ message: result.reason }, status);
    }

    return context.json({ approved: true });
  });

  app.get("/cli/device/projects", async (context) => {
    const session = await getCliDeviceSessionFromHeaders(
      context.req.raw.headers,
    );

    if (!session) {
      return context.json({ message: "Unauthorized." }, 401);
    }

    const projects = await listCliAccessibleProjects(session.organization.id);

    return context.json({
      organization: session.organization,
      projects,
    });
  });

  app.get("/cli/device/projects/:selector", async (context) => {
    const session = await getCliDeviceSessionFromHeaders(
      context.req.raw.headers,
    );

    if (!session) {
      return context.json({ message: "Unauthorized." }, 401);
    }

    const selector = context.req.param("selector");

    if (!selector) {
      return context.json({ message: "Project selector is required." }, 400);
    }

    const project = await findCliAccessibleProject({
      organizationId: session.organization.id,
      selector,
    });

    if (!project) {
      return context.json({ message: "Project not found." }, 404);
    }

    return context.json(project);
  });

  app.get("/cli/device/events/:eventId", async (context) => {
    const session = await getCliDeviceSessionFromHeaders(
      context.req.raw.headers,
    );

    if (!session) {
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
      organizationId: session.organization.id,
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
    const session = await getCliDeviceSessionFromHeaders(
      context.req.raw.headers,
    );

    if (!session) {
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
      deviceHostname: session.device.hostname,
      forwardTo: parsedBody.data.forwardTo,
      maxAttempts: parsedBody.data.maxAttempts,
      organizationId: session.organization.id,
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
    const revoked = await revokeCliDeviceSession(context.req.raw.headers);

    return context.json({ revoked });
  });

  return app;
});

export const runtime = "nodejs";

export const GET = handler;
export const POST = handler;
export const DELETE = handler;
