"use client";

import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <Card className="w-full max-w-xl overflow-hidden border-primary/15 bg-[linear-gradient(160deg,hsl(var(--card)),hsl(var(--card)/0.92))]">
      <CardHeader className="gap-4">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShieldCheck className="size-5" />
        </div>
        <div className="flex flex-col gap-3">
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {isCliApprovalFlow ? (
          <p className="text-sm leading-7 text-muted-foreground">
            Sign in with GitHub in this browser, then approve the waiting CLI
            device request.
          </p>
        ) : null}
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        {error ? (
          <p className="text-sm font-medium text-destructive">{error}</p>
        ) : null}

        <Button
          disabled={isSubmitting}
          onClick={handleClick}
          size="lg"
          type="button"
        >
          {isSubmitting ? "Redirecting to GitHub..." : "Continue with GitHub"}
          <ArrowRight />
        </Button>

        <p className="text-sm leading-7 text-muted-foreground">
          {alternateLabel}{" "}
          <Link
            className="font-medium text-foreground underline-offset-4 hover:underline"
            href={alternateHref}
          >
            Continue here
          </Link>
        </p>
      </CardContent>
    </Card>
  );
};
