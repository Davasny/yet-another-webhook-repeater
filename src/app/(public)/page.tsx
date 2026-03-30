import { redirect } from "next/navigation";
import { PublicSpotlight } from "@/components/shell/public-spotlight";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GithubLoginButton } from "@/features/auth/components/github-login-button";
import { getSession } from "@/features/auth/lib/get-session";

type HomePageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

const HomePage = async ({ searchParams }: HomePageProps) => {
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
          <div className="flex flex-col gap-4">
            <GithubLoginButton redirectTo={redirectTo} />
            <div className="grid gap-4 sm:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Capture</CardTitle>
                  <CardDescription>
                    Every request gets preserved with headers, payload, and
                    metadata.
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Observe</CardTitle>
                  <CardDescription>
                    Realtime event explorer, delivery state, and request
                    forensics.
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Replay</CardTitle>
                  <CardDescription>
                    Fire events back through enabled targets with one deliberate
                    click.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
            <Card className="border-dashed border-primary/25 bg-primary/5">
              <CardContent className="pt-6">
                <p className="text-sm leading-7 text-muted-foreground">
                  Built for developers who want a control room instead of a pile
                  of gray forms.
                </p>
              </CardContent>
            </Card>
          </div>
        }
        badge="Webhook operations, but actually nice"
        description="Capture, route, inspect, and replay webhook traffic through a polished workspace built for teams living inside event flows all day."
        kicker="Yet Another Webhook Repeater"
        title="A sharper command center for messy webhook reality."
      />
    </main>
  );
};

export default HomePage;
