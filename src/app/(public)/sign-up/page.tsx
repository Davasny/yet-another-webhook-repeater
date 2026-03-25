import { redirect } from "next/navigation";

import { GitHubAuthCard } from "@/features/auth/components/GitHubAuthCard";
import { getSession } from "@/features/auth/lib/get-session";

type SignUpPageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

const SignUpPage = async ({ searchParams }: SignUpPageProps) => {
  const params = await searchParams;
  const redirectTo = params.next?.startsWith("/") ? params.next : "/dashboard";
  const session = await getSession();

  if (session) {
    redirect(redirectTo);
  }

  return (
    <main className="centered-page">
      <GitHubAuthCard
        alternateHref={
          redirectTo === "/dashboard"
            ? "/sign-in"
            : `/sign-in?next=${encodeURIComponent(redirectTo)}`
        }
        alternateLabel="Already use GitHub here?"
        description="Create your workspace by authenticating with the GitHub account you want tied to this browser session."
        redirectTo={redirectTo}
        title="Get started with GitHub"
      />
    </main>
  );
};

export default SignUpPage;
