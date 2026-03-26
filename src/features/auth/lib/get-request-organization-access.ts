import { getBrowserSessionFromHeaders } from "@/features/auth/lib/get-browser-session-from-headers";
import { resolveCurrentOrganization } from "@/features/organizations/lib/resolve-current-organization";

export const getRequestOrganizationAccess = async (headers: Headers) => {
  const session = await getBrowserSessionFromHeaders(headers);

  return getRequestOrganizationAccessFromSession({
    headers,
    session,
  });
};

export const getRequestOrganizationAccessFromSession = async ({
  headers,
  session,
}: {
  headers: Headers;
  session: Awaited<ReturnType<typeof getBrowserSessionFromHeaders>>;
}) => {
  if (!session) {
    return null;
  }

  const currentOrganization = await resolveCurrentOrganization({
    headers,
    session: session.session,
    user: session.user,
  });

  return {
    actor: session.user,
    membership: currentOrganization.membership,
    organization: currentOrganization.organization,
    transport: "session" as const,
  };
};
