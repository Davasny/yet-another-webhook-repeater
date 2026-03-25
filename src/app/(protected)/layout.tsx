import type { ReactNode } from "react";

import { SignOutButton } from "@/features/auth/components/SignOutButton";
import { getRequiredSession } from "@/features/auth/lib/get-required-session";
import { resolveCurrentOrganizationFromRequest } from "@/features/organizations/lib/resolve-current-organization";

const ProtectedLayout = async ({ children }: { children: ReactNode }) => {
  const session = await getRequiredSession();
  const currentOrganization = await resolveCurrentOrganizationFromRequest(
    session.session,
    session.user,
  );

  return (
    <div className="protected-layout stack-lg">
      <header className="card row-between wrap-gap">
        <div className="stack-xs">
          <strong>{session.user.name}</strong>
          <span>{session.user.email}</span>
          <span>{currentOrganization.organization?.name}</span>
        </div>
        <SignOutButton />
      </header>
      {children}
    </div>
  );
};

export default ProtectedLayout;
