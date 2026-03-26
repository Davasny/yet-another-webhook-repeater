import { redirect } from "next/navigation";

import { PublicSpotlight } from "@/components/shell/PublicSpotlight";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSession } from "@/features/auth/lib/get-session";
import { CliDeviceApprovalForm } from "@/features/cli-devices/components/CliDeviceApprovalForm";
import { getCliDeviceAuthRequestByUserCode } from "@/features/cli-devices/lib/device-auth";
import { getUserMemberships } from "@/features/organizations/lib/get-user-memberships";
import { resolveCurrentOrganizationFromRequest } from "@/features/organizations/lib/resolve-current-organization";

type CliDevicePageProps = {
  searchParams: Promise<{
    userCode?: string;
  }>;
};

const CliDevicePage = async ({ searchParams }: CliDevicePageProps) => {
  const params = await searchParams;
  const userCode = params.userCode?.toUpperCase();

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
      `/sign-in?next=${encodeURIComponent(`/cli/device?userCode=${userCode}`)}`,
    );
  }

  const [request, memberships, currentOrganization] = await Promise.all([
    getCliDeviceAuthRequestByUserCode(userCode),
    getUserMemberships(session.user.id),
    resolveCurrentOrganizationFromRequest(session.session, session.user),
  ]);

  if (!request) {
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
                  Device {request.deviceDisplayName} on {request.deviceHostname}{" "}
                  ({request.devicePlatform}) is waiting for approval.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
                <span>
                  Approval requires an active browser session through GitHub.
                </span>
                <span>Expires at {request.expiresAt.toLocaleString()}.</span>
              </CardContent>
            </Card>

            {request.status === "pending" && defaultOrganizationId ? (
              <CliDeviceApprovalForm
                defaultOrganizationId={defaultOrganizationId}
                memberships={memberships}
                userCode={request.userCode}
              />
            ) : null}

            {request.status === "approved" ? (
              <Card>
                <CardHeader>
                  <CardTitle>Approved</CardTitle>
                  <CardDescription>
                    The CLI can finish sign-in now. Return to your terminal.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : null}

            {request.status === "consumed" ? (
              <Card>
                <CardHeader>
                  <CardTitle>Already connected</CardTitle>
                  <CardDescription>
                    This device already exchanged its authorization. Run login
                    again to create a new session.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : null}

            {request.status === "expired" ? (
              <Card>
                <CardHeader>
                  <CardTitle>Expired</CardTitle>
                  <CardDescription>
                    This device code expired. Start a new login flow from the
                    CLI.
                  </CardDescription>
                </CardHeader>
              </Card>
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
