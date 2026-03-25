"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type CliDeviceApprovalFormProps = {
  defaultOrganizationId: string;
  memberships: Array<{
    organizationId: string;
    organizationName: string;
    role: string;
  }>;
  userCode: string;
};

export const CliDeviceApprovalForm = ({
  defaultOrganizationId,
  memberships,
  userCode,
}: CliDeviceApprovalFormProps) => {
  const router = useRouter();
  const [organizationId, setOrganizationId] = useState(defaultOrganizationId);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const selectedMembership = useMemo(() => {
    return memberships.find(
      (membership) => membership.organizationId === organizationId,
    );
  }, [memberships, organizationId]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    const response = await fetch("/api/cli/device/approve", {
      body: JSON.stringify({ organizationId, userCode }),
      headers: {
        "content-type": "application/json",
      },
      method: "POST",
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      setError(payload?.message ?? "Could not approve this device.");
      setIsSubmitting(false);
      return;
    }

    router.refresh();
  };

  return (
    <div className="card stack">
      <div className="stack-sm">
        <h1>Authorize CLI device</h1>
        <p>
          Grant this waiting CLI session access to one organization so it can
          subscribe to project events.
        </p>
        <p className="text-muted">
          This approval uses the GitHub account currently signed into the web
          app.
        </p>
      </div>
      <label className="stack-xs" htmlFor="organizationId">
        <span>Organization</span>
        <select
          className="input"
          id="organizationId"
          onChange={(event) => setOrganizationId(event.target.value)}
          value={organizationId}
        >
          {memberships.map((membership) => {
            return (
              <option
                key={membership.organizationId}
                value={membership.organizationId}
              >
                {membership.organizationName}
              </option>
            );
          })}
        </select>
      </label>
      <div className="stack-xs text-muted">
        <span>User code: {userCode}</span>
        <span>Role: {selectedMembership?.role ?? "member"}</span>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      <button
        className="button"
        disabled={isSubmitting}
        onClick={handleSubmit}
        type="button"
      >
        {isSubmitting ? "Authorizing..." : "Authorize device"}
      </button>
    </div>
  );
};
