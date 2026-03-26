import { redirect } from "next/navigation";

import { PublicSpotlight } from "@/components/shell/PublicSpotlight";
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
    <main>
      <PublicSpotlight
        actions={
          <GitHubAuthCard
            alternateHref={
              redirectTo === "/dashboard"
                ? "/sign-in"
                : `/sign-in?next=${encodeURIComponent(redirectTo)}`
            }
            alternateLabel="Already use GitHub here?"
            description="Create a browser-backed workspace for organization management, project routing, and live webhook inspection."
            redirectTo={redirectTo}
            title="Get started with GitHub"
          />
        }
        badge="New workspace"
        description="Spin up a cleaner webhook operations panel around the GitHub identity your team already trusts."
        kicker="Welcome"
        title="Start fresh with a web panel that finally feels deliberate."
      />
    </main>
  );
};

export default SignUpPage;
