import { and, asc, eq, inArray, isNull, or } from "drizzle-orm";
import {
  type CliDeviceAuthRequestStatus,
  cliDeviceAuthRequestTable,
  cliDeviceSessionTable,
  cliDeviceTable,
} from "@/features/cli-devices/db";
import {
  cliDeviceAuthRequestLifetimeMs,
  cliDevicePollIntervalSeconds,
  cliDeviceSessionLifetimeMs,
} from "@/features/cli-devices/lib/constants";
import {
  createCliAccessToken,
  createCliDeviceCode,
  createCliUserCode,
  hashCliDeviceSecret,
} from "@/features/cli-devices/lib/secrets";
import { forwardingTargetTable } from "@/features/forwarding-targets/db";
import { projectTable } from "@/features/projects/db";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";
import { webhookEventTable } from "@/features/webhook-events/db";
import { env } from "@/lib/config/env";
import {
  memberTable,
  organizationTable,
  userTable,
} from "@/lib/db/auth-schema";
import { db } from "@/lib/db/client";

const getAuthRequestState = ({
  expiresAt,
  status,
}: {
  expiresAt: Date;
  status: CliDeviceAuthRequestStatus;
}) => {
  if (status === "expired") {
    return "expired" as const;
  }

  if (expiresAt.getTime() <= Date.now()) {
    return "expired" as const;
  }

  return status;
};

const expireAuthRequestIfNeeded = async ({
  expiresAt,
  id,
  status,
}: {
  expiresAt: Date;
  id: string;
  status: CliDeviceAuthRequestStatus;
}) => {
  if (
    status === "expired" ||
    expiresAt.getTime() > Date.now() ||
    status === "consumed" ||
    status === "denied"
  ) {
    return;
  }

  await db
    .update(cliDeviceAuthRequestTable)
    .set({
      status: "expired",
    })
    .where(eq(cliDeviceAuthRequestTable.id, id));
};

const upsertCliDevice = async ({
  deviceIdentifier,
  displayName,
  hostname,
  platform,
}: {
  deviceIdentifier: string;
  displayName: string;
  hostname: string;
  platform: string;
}) => {
  const existingDevice = await db.query.cliDevice.findFirst({
    where: eq(cliDeviceTable.deviceIdentifier, deviceIdentifier),
  });

  if (existingDevice) {
    const [device] = await db
      .update(cliDeviceTable)
      .set({
        displayName,
        hostname,
        lastSeenAt: new Date(),
        platform,
      })
      .where(eq(cliDeviceTable.id, existingDevice.id))
      .returning();

    return device;
  }

  const [device] = await db
    .insert(cliDeviceTable)
    .values({
      deviceIdentifier,
      displayName,
      hostname,
      lastSeenAt: new Date(),
      platform,
    })
    .returning();

  return device;
};

export const createCliDeviceAuthRequest = async ({
  deviceIdentifier,
  displayName,
  hostname,
  platform,
}: {
  deviceIdentifier: string;
  displayName: string;
  hostname: string;
  platform: string;
}) => {
  const device = await upsertCliDevice({
    deviceIdentifier,
    displayName,
    hostname,
    platform,
  });
  const deviceCode = createCliDeviceCode();
  const userCode = createCliUserCode();
  const expiresAt = new Date(Date.now() + cliDeviceAuthRequestLifetimeMs);

  await db
    .update(cliDeviceAuthRequestTable)
    .set({
      status: "expired",
    })
    .where(
      and(
        eq(cliDeviceAuthRequestTable.cliDeviceId, device.id),
        inArray(cliDeviceAuthRequestTable.status, ["pending", "approved"]),
      ),
    );

  const [request] = await db
    .insert(cliDeviceAuthRequestTable)
    .values({
      cliDeviceId: device.id,
      deviceCodeHash: hashCliDeviceSecret(deviceCode),
      expiresAt,
      status: "pending",
      userCode,
    })
    .returning();

  return {
    deviceCode,
    expiresAt: request.expiresAt,
    intervalSeconds: cliDevicePollIntervalSeconds,
    userCode: request.userCode,
    verificationUri: `${env.NEXT_PUBLIC_APP_URL}/cli/device?userCode=${encodeURIComponent(request.userCode)}`,
  };
};

export const getCliDeviceAuthRequestByUserCode = async (userCode: string) => {
  const [request] = await db
    .select({
      approvedAt: cliDeviceAuthRequestTable.approvedAt,
      approvedOrganizationId: cliDeviceAuthRequestTable.approvedOrganizationId,
      createdAt: cliDeviceAuthRequestTable.createdAt,
      deviceDisplayName: cliDeviceTable.displayName,
      deviceHostname: cliDeviceTable.hostname,
      devicePlatform: cliDeviceTable.platform,
      expiresAt: cliDeviceAuthRequestTable.expiresAt,
      id: cliDeviceAuthRequestTable.id,
      status: cliDeviceAuthRequestTable.status,
      userCode: cliDeviceAuthRequestTable.userCode,
    })
    .from(cliDeviceAuthRequestTable)
    .innerJoin(
      cliDeviceTable,
      eq(cliDeviceAuthRequestTable.cliDeviceId, cliDeviceTable.id),
    )
    .where(eq(cliDeviceAuthRequestTable.userCode, userCode))
    .limit(1);

  if (!request) {
    return null;
  }

  await expireAuthRequestIfNeeded({
    expiresAt: request.expiresAt,
    id: request.id,
    status: request.status,
  }).catch(() => undefined);

  return {
    ...request,
    status: getAuthRequestState({
      expiresAt: request.expiresAt,
      status: request.status,
    }),
  };
};

export const approveCliDeviceAuthRequest = async ({
  organizationId,
  userCode,
  userId,
}: {
  organizationId: string;
  userCode: string;
  userId: string;
}) => {
  const request = await db.query.cliDeviceAuthRequest.findFirst({
    where: eq(cliDeviceAuthRequestTable.userCode, userCode),
  });

  if (!request) {
    return {
      ok: false as const,
      reason: "not_found" as const,
    };
  }

  const state = getAuthRequestState({
    expiresAt: request.expiresAt,
    status: request.status,
  });

  if (state === "expired") {
    await expireAuthRequestIfNeeded({
      expiresAt: request.expiresAt,
      id: request.id,
      status: request.status,
    });

    return {
      ok: false as const,
      reason: "expired" as const,
    };
  }

  if (request.status === "consumed") {
    return {
      ok: false as const,
      reason: "consumed" as const,
    };
  }

  if (request.status === "approved") {
    return {
      ok: true as const,
    };
  }

  const membership = await db.query.member.findFirst({
    where: and(
      eq(memberTable.organizationId, organizationId),
      eq(memberTable.userId, userId),
    ),
  });

  if (!membership) {
    return {
      ok: false as const,
      reason: "forbidden" as const,
    };
  }

  await db
    .update(cliDeviceAuthRequestTable)
    .set({
      approvedAt: new Date(),
      approvedByUserId: userId,
      approvedOrganizationId: organizationId,
      status: "approved",
    })
    .where(eq(cliDeviceAuthRequestTable.id, request.id));

  return {
    ok: true as const,
  };
};

export const exchangeCliDeviceAuthRequest = async ({
  deviceCode,
}: {
  deviceCode: string;
}) => {
  const request = await db.query.cliDeviceAuthRequest.findFirst({
    where: eq(
      cliDeviceAuthRequestTable.deviceCodeHash,
      hashCliDeviceSecret(deviceCode),
    ),
  });

  if (!request) {
    return {
      ok: false as const,
      reason: "invalid" as const,
    };
  }

  const state = getAuthRequestState({
    expiresAt: request.expiresAt,
    status: request.status,
  });

  if (state === "expired") {
    await expireAuthRequestIfNeeded({
      expiresAt: request.expiresAt,
      id: request.id,
      status: request.status,
    });

    return {
      ok: false as const,
      reason: "expired" as const,
    };
  }

  if (request.status === "pending") {
    return {
      ok: false as const,
      reason: "pending" as const,
    };
  }

  if (request.status === "denied") {
    return {
      ok: false as const,
      reason: "denied" as const,
    };
  }

  if (request.status === "consumed") {
    return {
      ok: false as const,
      reason: "consumed" as const,
    };
  }

  if (!request.approvedByUserId || !request.approvedOrganizationId) {
    return {
      ok: false as const,
      reason: "invalid" as const,
    };
  }

  const approvedByUserId = request.approvedByUserId;
  const approvedOrganizationId = request.approvedOrganizationId;

  const accessToken = createCliAccessToken();
  const expiresAt = new Date(Date.now() + cliDeviceSessionLifetimeMs);

  const session = await db.transaction(async (tx) => {
    await tx
      .update(cliDeviceSessionTable)
      .set({
        revokedAt: new Date(),
      })
      .where(
        and(
          eq(cliDeviceSessionTable.cliDeviceId, request.cliDeviceId),
          isNull(cliDeviceSessionTable.revokedAt),
        ),
      );

    const [createdSession] = await tx
      .insert(cliDeviceSessionTable)
      .values([
        {
          cliDeviceId: request.cliDeviceId,
          expiresAt,
          lastSeenAt: new Date(),
          organizationId: approvedOrganizationId,
          tokenHash: hashCliDeviceSecret(accessToken),
          userId: approvedByUserId,
        },
      ])
      .returning();

    await tx
      .update(cliDeviceAuthRequestTable)
      .set({
        exchangedAt: new Date(),
        status: "consumed",
      })
      .where(eq(cliDeviceAuthRequestTable.id, request.id));

    await tx
      .update(cliDeviceTable)
      .set({
        lastSeenAt: new Date(),
      })
      .where(eq(cliDeviceTable.id, request.cliDeviceId));

    return createdSession;
  });

  const approvedOrganization = await db.query.organization.findFirst({
    where: eq(organizationTable.id, approvedOrganizationId),
  });

  return {
    ok: true as const,
    accessToken,
    expiresAt: session.expiresAt,
    organization: approvedOrganization,
  };
};

export const getCliDeviceSessionFromHeaders = async (headers: Headers) => {
  const authorization = headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice("Bearer ".length).trim();

  if (!token) {
    return null;
  }

  const [session] = await db
    .select({
      cliDeviceId: cliDeviceSessionTable.cliDeviceId,
      deviceIdentifier: cliDeviceTable.deviceIdentifier,
      deviceHostname: cliDeviceTable.hostname,
      deviceName: cliDeviceTable.displayName,
      expiresAt: cliDeviceSessionTable.expiresAt,
      organizationId: cliDeviceSessionTable.organizationId,
      organizationName: organizationTable.name,
      organizationSlug: organizationTable.slug,
      revokedAt: cliDeviceSessionTable.revokedAt,
      sessionId: cliDeviceSessionTable.id,
      userEmail: userTable.email,
      userId: userTable.id,
      userName: userTable.name,
    })
    .from(cliDeviceSessionTable)
    .innerJoin(
      cliDeviceTable,
      eq(cliDeviceSessionTable.cliDeviceId, cliDeviceTable.id),
    )
    .innerJoin(userTable, eq(cliDeviceSessionTable.userId, userTable.id))
    .innerJoin(
      organizationTable,
      eq(cliDeviceSessionTable.organizationId, organizationTable.id),
    )
    .where(eq(cliDeviceSessionTable.tokenHash, hashCliDeviceSecret(token)))
    .limit(1);

  if (!session) {
    return null;
  }

  if (session.revokedAt || session.expiresAt.getTime() <= Date.now()) {
    return null;
  }

  const membership = await db.query.member.findFirst({
    where: and(
      eq(memberTable.organizationId, session.organizationId),
      eq(memberTable.userId, session.userId),
    ),
  });

  if (!membership) {
    return null;
  }

  void Promise.all([
    db
      .update(cliDeviceSessionTable)
      .set({
        lastSeenAt: new Date(),
      })
      .where(eq(cliDeviceSessionTable.id, session.sessionId)),
    db
      .update(cliDeviceTable)
      .set({
        lastSeenAt: new Date(),
      })
      .where(eq(cliDeviceTable.id, session.cliDeviceId)),
  ]).catch(() => undefined);

  return {
    device: {
      hostname: session.deviceHostname,
      id: session.cliDeviceId,
      identifier: session.deviceIdentifier,
      name: session.deviceName,
    },
    organization: {
      id: session.organizationId,
      name: session.organizationName,
      slug: session.organizationSlug,
    },
    session: {
      expiresAt: session.expiresAt,
      id: session.sessionId,
    },
    user: {
      email: session.userEmail,
      id: session.userId,
      name: session.userName,
    },
  };
};

export const revokeCliDeviceSession = async (headers: Headers) => {
  const authorization = headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return false;
  }

  const token = authorization.slice("Bearer ".length).trim();

  if (!token) {
    return false;
  }

  const [session] = await db
    .update(cliDeviceSessionTable)
    .set({
      revokedAt: new Date(),
    })
    .where(
      and(
        eq(cliDeviceSessionTable.tokenHash, hashCliDeviceSecret(token)),
        isNull(cliDeviceSessionTable.revokedAt),
      ),
    )
    .returning({
      id: cliDeviceSessionTable.id,
    });

  return Boolean(session);
};

export const listCliAccessibleProjects = async (organizationId: string) => {
  return db
    .select({
      createdAt: projectTable.createdAt,
      id: projectTable.id,
      name: projectTable.name,
      projectKey: projectTable.projectKey,
      slug: projectTable.slug,
    })
    .from(projectTable)
    .where(
      and(
        eq(projectTable.organizationId, organizationId),
        isNull(projectTable.archivedAt),
      ),
    )
    .orderBy(asc(projectTable.createdAt));
};

export const findCliAccessibleProject = async ({
  organizationId,
  selector,
}: {
  organizationId: string;
  selector: string;
}) => {
  const [project] = await db
    .select({
      id: projectTable.id,
      name: projectTable.name,
      projectKey: projectTable.projectKey,
      slug: projectTable.slug,
    })
    .from(projectTable)
    .where(
      and(
        eq(projectTable.organizationId, organizationId),
        isNull(projectTable.archivedAt),
        or(
          eq(projectTable.id, selector),
          eq(projectTable.slug, selector),
          eq(projectTable.projectKey, selector),
        ),
      ),
    )
    .limit(1);

  return project ?? null;
};

export const getCliAccessibleWebhookEvent = async ({
  eventId,
  organizationId,
  projectId,
}: {
  eventId: string;
  organizationId: string;
  projectId: string;
}) => {
  const [event] = await db
    .select({
      bodyRaw: webhookEventTable.bodyRaw,
      contentType: webhookEventTable.contentType,
      headers: webhookEventTable.headers,
      id: webhookEventTable.id,
      method: webhookEventTable.method,
      path: webhookEventTable.path,
      projectId: webhookEventTable.projectId,
      query: webhookEventTable.query,
      receivedAt: webhookEventTable.receivedAt,
    })
    .from(webhookEventTable)
    .innerJoin(projectTable, eq(webhookEventTable.projectId, projectTable.id))
    .where(
      and(
        eq(webhookEventTable.id, eventId),
        eq(webhookEventTable.projectId, projectId),
        eq(projectTable.organizationId, organizationId),
      ),
    )
    .limit(1);

  return event ?? null;
};

const createCliForwardingTargetName = (
  forwardTo: string,
  deviceHostname: string,
) => {
  const targetUrl = new URL(forwardTo);

  return `CLI ${deviceHostname} (${targetUrl.host})`;
};

export const registerCliForwardingTarget = async ({
  deviceHostname,
  forwardTo,
  maxAttempts,
  organizationId,
  projectId,
}: {
  deviceHostname: string;
  forwardTo: string;
  maxAttempts: number;
  organizationId: string;
  projectId: string;
}) => {
  const project = await getProjectById(projectId, organizationId);

  if (!project) {
    return null;
  }

  const [existingTarget] = await db
    .select({
      id: forwardingTargetTable.id,
      url: forwardingTargetTable.url,
    })
    .from(forwardingTargetTable)
    .where(
      and(
        eq(forwardingTargetTable.organizationId, organizationId),
        eq(forwardingTargetTable.projectId, projectId),
        eq(forwardingTargetTable.url, forwardTo),
      ),
    )
    .limit(1);

  if (existingTarget) {
    await db
      .update(forwardingTargetTable)
      .set({
        enabled: true,
        maxAttempts,
        name: createCliForwardingTargetName(forwardTo, deviceHostname),
      })
      .where(eq(forwardingTargetTable.id, existingTarget.id));

    return existingTarget;
  }

  const [target] = await db
    .insert(forwardingTargetTable)
    .values({
      enabled: true,
      name: createCliForwardingTargetName(forwardTo, deviceHostname),
      maxAttempts,
      organizationId,
      projectId,
      targetType: "http",
      url: forwardTo,
    })
    .returning({
      id: forwardingTargetTable.id,
      url: forwardingTargetTable.url,
    });

  return target;
};
