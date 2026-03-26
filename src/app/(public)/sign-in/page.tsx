import { redirect } from "next/navigation";

import { PublicSpotlight } from "@/components/shell/PublicSpotlight";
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
    <main>
      <PublicSpotlight
        actions={
          <GitHubAuthCard
            alternateHref={
              redirectTo === "/dashboard"
                ? "/sign-up"
                : `/sign-up?next=${encodeURIComponent(redirectTo)}`
            }
            alternateLabel="Need a GitHub-backed account?"
            description="Access your organizations, inspect deliveries, and approve CLI device requests from one focused workspace."
            redirectTo={redirectTo}
            title="Sign in with GitHub"
          />
        }
        badge="Session gateway"
        description="Your browser becomes the control plane for projects, replay approvals, and organization-aware routing."
        kicker="Secure access"
        title="Get into the panel with one trusted GitHub identity."
      />
    </main>
  );
};

export default SignInPage;
