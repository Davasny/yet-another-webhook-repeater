import { redirect } from "next/navigation";

import { GitHubAuthCard } from "@/features/auth/components/GitHubAuthCard";
import { getSession } from "@/features/auth/lib/get-session";

type SignInPageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

const SignInPage = async ({ searchParams }: SignInPageProps) => {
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
            ? "/sign-up"
            : `/sign-up?next=${encodeURIComponent(redirectTo)}`
        }
        alternateLabel="Need a GitHub-backed account?"
        description="Access your organizations and approve CLI device requests with your GitHub session."
        redirectTo={redirectTo}
        title="Sign in with GitHub"
      />
    </main>
  );
};

export default SignInPage;
