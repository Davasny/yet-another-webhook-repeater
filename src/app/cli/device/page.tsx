import { redirect } from "next/navigation";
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
      <main className="centered-page">
        <section className="card stack">
          <h1>Missing user code</h1>
          <p>
            Open the CLI link again or paste the CLI user code into the URL.
          </p>
        </section>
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
      <main className="centered-page">
        <section className="card stack">
          <h1>Request not found</h1>
          <p>The device request no longer exists or was never created.</p>
        </section>
      </main>
    );
  }

  const defaultOrganizationId =
    currentOrganization.organization?.id ?? memberships[0]?.organizationId;

  return (
    <main className="centered-page">
      <section
        className="stack-lg"
        style={{ maxWidth: "36rem", width: "100%" }}
      >
        <div className="card stack-sm">
          <h1>CLI device sign-in</h1>
          <p>
            Device <strong>{request.deviceDisplayName}</strong> on{" "}
            {request.deviceHostname} ({request.devicePlatform}) is waiting for
            approval.
          </p>
          <p className="text-muted">
            Approval requires an active browser session authenticated through
            GitHub.
          </p>
          <p className="text-muted">
            Expires at {request.expiresAt.toLocaleString()}.
          </p>
        </div>

        {request.status === "pending" && defaultOrganizationId ? (
          <CliDeviceApprovalForm
            defaultOrganizationId={defaultOrganizationId}
            memberships={memberships}
            userCode={request.userCode}
          />
        ) : null}

        {request.status === "approved" ? (
          <section className="card stack-sm">
            <h2>Approved</h2>
            <p>The CLI can finish sign-in now. Return to your terminal.</p>
          </section>
        ) : null}

        {request.status === "consumed" ? (
          <section className="card stack-sm">
            <h2>Already connected</h2>
            <p>
              This device already exchanged its authorization. Run `login` again
              to create a new session.
            </p>
          </section>
        ) : null}

        {request.status === "expired" ? (
          <section className="card stack-sm">
            <h2>Expired</h2>
            <p>
              This device code expired. Start a new `login` flow from the CLI.
            </p>
          </section>
        ) : null}
      </section>
    </main>
  );
};

export default CliDevicePage;
