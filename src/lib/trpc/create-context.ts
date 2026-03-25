import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

import { getBrowserSessionFromHeaders } from "@/features/auth/lib/get-browser-session-from-headers";
import { getRequestOrganizationAccessFromSession } from "@/features/auth/lib/get-request-organization-access";

export const createTrpcContext = async (
  options: FetchCreateContextFnOptions,
) => {
  const session = await getBrowserSessionFromHeaders(options.req.headers);

  if (!session) {
    return {
      headers: options.req.headers,
      session: null,
      actor: null,
      organization: null,
      membership: null,
    };
  }

  const currentOrganization = await getRequestOrganizationAccessFromSession({
    headers: options.req.headers,
    session,
  });

  return {
    headers: options.req.headers,
    session,
    actor: session.user,
    organization: currentOrganization?.organization ?? null,
    membership: currentOrganization?.membership ?? null,
  };
};

export type TrpcContext = Awaited<ReturnType<typeof createTrpcContext>>;
