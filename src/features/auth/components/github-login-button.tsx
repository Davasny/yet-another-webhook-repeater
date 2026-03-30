"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { FormErrorMessage } from "@/components/ui/form-error-message/form-error-message";
import { authClient } from "@/features/auth/lib/auth-client";

type GitHubLoginButtonProps = {
  redirectTo: string;
};

export const GithubLoginButton = ({ redirectTo }: GitHubLoginButtonProps) => {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
          setError(context.error.message || "Could not start GitHub login.");
          setIsSubmitting(false);
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <Button
        className="w-full bg-[#24292f] text-white hover:bg-[#1f2328] sm:w-auto"
        disabled={isSubmitting}
        onClick={handleClick}
        size="lg"
        type="button"
      >
        <svg
          aria-hidden="true"
          className="size-4"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.38.6.1.82-.26.82-.58 0-.28-.01-1.04-.02-2.04-3.34.72-4.04-1.61-4.04-1.61-.54-1.38-1.33-1.74-1.33-1.74-1.08-.74.08-.72.08-.72 1.2.08 1.83 1.23 1.83 1.23 1.06 1.82 2.8 1.3 3.48 1 .1-.77.42-1.3.76-1.6-2.66-.3-5.47-1.33-5.47-5.93 0-1.3.46-2.37 1.23-3.2-.13-.3-.53-1.52.12-3.16 0 0 1-.32 3.3 1.22a11.5 11.5 0 0 1 6 0c2.3-1.54 3.3-1.22 3.3-1.22.66 1.64.26 2.86.13 3.16.76.83 1.22 1.9 1.22 3.2 0 4.6-2.8 5.62-5.48 5.92.43.38.82 1.12.82 2.26 0 1.63-.02 2.95-.02 3.35 0 .32.22.69.83.58A12 12 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
        </svg>
        {isSubmitting ? "Redirecting to GitHub..." : "Login with GitHub"}
      </Button>
      {error ? <FormErrorMessage>{error}</FormErrorMessage> : null}
    </div>
  );
};
