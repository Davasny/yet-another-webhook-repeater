import { and, asc, eq, isNull, or } from "drizzle-orm";
import { forwardingTargetTable } from "@/features/forwarding-targets/db";
import { projectTable } from "@/features/projects/db";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";
import { webhookEventTable } from "@/features/webhook-events/db";
import { db } from "@/lib/db/client";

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
