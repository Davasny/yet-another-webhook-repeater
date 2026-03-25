import { headers as getHeaders } from "next/headers";
import { auth } from "@/features/auth/lib/auth";
import { createDefaultOrganizationName } from "@/features/organizations/lib/create-default-organization-name";
import { createOrganizationForUser } from "@/features/organizations/lib/create-organization-for-user";
import { getUserMemberships } from "@/features/organizations/lib/get-user-memberships";

type SessionUser = typeof auth.$Infer.Session.user;
type SessionSession = typeof auth.$Infer.Session.session;

type ResolveCurrentOrganizationInput = {
  headers: Headers;
  session: SessionSession;
  user: SessionUser;
};

export const resolveCurrentOrganization = async ({
  headers,
  session,
  user,
}: ResolveCurrentOrganizationInput) => {
  let memberships = await getUserMemberships(user.id);

  if (memberships.length === 0) {
    await createOrganizationForUser(headers, user.id, {
      name: createDefaultOrganizationName(user.name, user.email),
    });

    memberships = await getUserMemberships(user.id);
  }

  const matchingMembership = memberships.find((membership) => {
    return membership.organizationId === session.activeOrganizationId;
  });

  const currentMembership = matchingMembership ?? memberships[0];

  if (
    currentMembership &&
    currentMembership.organizationId !== session.activeOrganizationId
  ) {
    await auth.api.setActiveOrganization({
      headers,
      body: {
        organizationId: currentMembership.organizationId,
      },
    });
  }

  if (!currentMembership) {
    return {
      membership: null,
      organization: null,
    };
  }

  return {
    membership: {
      id: currentMembership.membershipId,
      role: currentMembership.role,
    },
    organization: {
      id: currentMembership.organizationId,
      name: currentMembership.organizationName,
      slug: currentMembership.organizationSlug,
      createdAt: currentMembership.organizationCreatedAt,
    },
  };
};

export const resolveCurrentOrganizationFromRequest = async (
  session: SessionSession,
  user: SessionUser,
) => {
  return resolveCurrentOrganization({
    headers: await getHeaders(),
    session,
    user,
  });
};
