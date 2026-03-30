import { redirect } from "next/navigation";

import { PublicSpotlight } from "@/components/shell/public-spotlight";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSession } from "@/features/auth/lib/get-session";
import { CliDeviceApprovalForm } from "@/features/cli-devices/components/cli-device-approval-form";
import { getUserMemberships } from "@/features/organizations/lib/get-user-memberships";
import { resolveCurrentOrganizationFromRequest } from "@/features/organizations/lib/resolve-current-organization";
import { env } from "@/lib/config/env";

type CliDevicePageProps = {
  searchParams: Promise<{
    user_code?: string;
    userCode?: string;
  }>;
};

const CliDevicePage = async ({ searchParams }: CliDevicePageProps) => {
  const params = await searchParams;
  const userCode = (params.userCode ?? params.user_code)?.toUpperCase();

  if (!userCode) {
    return (
      <main>
        <PublicSpotlight
          actions={
            <Card>
              <CardHeader>
                <CardTitle>Missing user code</CardTitle>
                <CardDescription>
                  Open the CLI link again or paste the device code back into the
                  URL.
                </CardDescription>
              </CardHeader>
            </Card>
          }
          badge="CLI authorization"
          description="Approve browser-authenticated device sessions for your CLI without losing organization context."
          kicker="Device flow"
          title="This approval page needs a valid device code."
        />
      </main>
    );
  }

  const session = await getSession();

  if (!session) {
    redirect(
      `/?next=${encodeURIComponent(`/cli/device?user_code=${userCode}`)}`,
    );
  }

  const [verificationResponse, memberships, currentOrganization] =
    await Promise.all([
      fetch(
        `${env.BETTER_AUTH_URL}/api/auth/device?user_code=${encodeURIComponent(userCode)}`,
        {
          cache: "no-store",
        },
      ),
      getUserMemberships(session.user.id),
      resolveCurrentOrganizationFromRequest(session.session, session.user),
    ]);

  if (!verificationResponse.ok) {
    return (
      <main>
        <PublicSpotlight
          actions={
            <Card>
              <CardHeader>
                <CardTitle>Request not found</CardTitle>
                <CardDescription>
                  The device request no longer exists or was never created.
                </CardDescription>
              </CardHeader>
            </Card>
          }
          badge="CLI authorization"
          description="The terminal session probably expired or the URL was copied incorrectly."
          kicker="Device flow"
          title="We couldn’t find a waiting CLI approval."
        />
      </main>
    );
  }

  const defaultOrganizationId =
    currentOrganization.organization?.id ?? memberships[0]?.organizationId;

  return (
    <main>
      <PublicSpotlight
        actions={
          <div className="flex w-full flex-col gap-4">
            <Card className="border-primary/15 bg-primary/5">
              <CardHeader>
                <CardTitle>CLI device sign-in</CardTitle>
                <CardDescription>
                  A CLI session is waiting for approval for code {userCode}.
                </CardDescription>
              </CardHeader>
            </Card>

            {defaultOrganizationId ? (
              <CliDeviceApprovalForm
                defaultOrganizationId={defaultOrganizationId}
                memberships={memberships}
                userCode={userCode}
              />
            ) : null}
          </div>
        }
        badge="CLI authorization"
        description="Approve device access with the right organization before your terminal starts listening for live project events."
        kicker="Browser-backed approval"
        title="Authorize a waiting CLI device with confidence."
      />
    </main>
  );
};

export default CliDevicePage;
