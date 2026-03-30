import type { ReactNode } from "react";

import { DashboardNavigation } from "@/components/shell/dashboard-navigation";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { getRequiredSession } from "@/features/auth/lib/get-required-session";
import { resolveCurrentOrganizationFromRequest } from "@/features/organizations/lib/resolve-current-organization";

const ProtectedLayout = async ({ children }: { children: ReactNode }) => {
  const session = await getRequiredSession();
  const currentOrganization = await resolveCurrentOrganizationFromRequest(
    session.session,
    session.user,
  );

  return (
    <div className="min-h-screen px-4 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto flex max-w-[96rem] flex-col gap-4 lg:flex-row lg:gap-6">
        <DashboardNavigation
          organizationName={
            currentOrganization.organization?.name ?? "No organization"
          }
          signOutAction={<SignOutButton />}
          userEmail={session.user.email}
          userName={session.user.name}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
      </div>
    </div>
  );
};

export default ProtectedLayout;
