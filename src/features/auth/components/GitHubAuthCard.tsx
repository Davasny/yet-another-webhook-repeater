"use client";

import Link from "next/link";
import { useState } from "react";

import { authClient } from "@/features/auth/lib/auth-client";

type GitHubAuthCardProps = {
  alternateHref: string;
  alternateLabel: string;
  description: string;
  redirectTo?: string;
  title: string;
};

export const GitHubAuthCard = ({
  alternateHref,
  alternateLabel,
  description,
  redirectTo = "/dashboard",
  title,
}: GitHubAuthCardProps) => {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isCliApprovalFlow = redirectTo.startsWith("/cli/device");

  const handleClick = async () => {
    setError(null);
    setIsSubmitting(true);

    await authClient.signIn.social(
      {
        callbackURL: redirectTo,
        provider: "github",
      },
      {
        onError: (context) => {
          setError(context.error.message || "Could not start GitHub sign-in.");
          setIsSubmitting(false);
        },
      },
    );
  };

  return (
    <section
      className="card stack"
      style={{ maxWidth: "30rem", width: "100%" }}
    >
      <div className="stack-sm">
        <h1>{title}</h1>
        <p>{description}</p>
        {isCliApprovalFlow ? (
          <p className="text-muted">
            Sign in with GitHub in this browser, then approve the waiting CLI
            device request.
          </p>
        ) : null}
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      <button
        className="button"
        disabled={isSubmitting}
        onClick={handleClick}
        type="button"
      >
        {isSubmitting ? "Redirecting to GitHub..." : "Continue with GitHub"}
      </button>

      <p className="text-muted">
        {alternateLabel} <Link href={alternateHref}>Continue here</Link>
      </p>
    </section>
  );
};
