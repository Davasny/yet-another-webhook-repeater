import { getBrowserSessionFromHeaders } from "@/features/auth/lib/get-browser-session-from-headers";
import { getCliDeviceSessionFromHeaders } from "@/features/cli-devices/lib/device-auth";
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
  if (session) {
    const currentOrganization = await resolveCurrentOrganization({
      headers,
      session: session.session,
      user: session.user,
    });

    return {
      actor: session.user,
      membership: currentOrganization.membership,
      organization: currentOrganization.organization,
      transport: "browser" as const,
    };
  }

  const cliSession = await getCliDeviceSessionFromHeaders(headers);

  if (!cliSession) {
    return null;
  }

  return {
    actor: cliSession.user,
    membership: null,
    organization: cliSession.organization,
    transport: "cli" as const,
  };
};
