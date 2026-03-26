import { Settings } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shell/PageHeader";
import { ProjectTabs } from "@/components/shell/ProjectTabs";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRequiredSession } from "@/features/auth/lib/get-required-session";
import { ForwardingTargetsPanel } from "@/features/forwarding-targets/components/ForwardingTargetsPanel";
import { resolveCurrentOrganizationFromRequest } from "@/features/organizations/lib/resolve-current-organization";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";
import { getProjectIngestUrl } from "@/features/projects/lib/get-project-ingest-url";
import { WebhookEventList } from "@/features/webhook-events/components/WebhookEventList";

type ProjectOverviewPageProps = {
  params: Promise<{
    projectId: string;
  }>;
};

const ProjectOverviewPage = async ({ params }: ProjectOverviewPageProps) => {
  const routeParams = await params;
  const session = await getRequiredSession();
  const currentOrganization = await resolveCurrentOrganizationFromRequest(
    session.session,
    session.user,
  );

  if (!currentOrganization.organization) {
    notFound();
  }

  const project = await getProjectById(
    routeParams.projectId,
    currentOrganization.organization.id,
  );

  if (!project) {
    notFound();
  }

  return (
    <main className="flex flex-col gap-6">
      <PageHeader
        actions={
          <>
            <Button asChild size="icon" variant="outline">
              <Link href={`/dashboard/projects/${project.id}/settings`}>
                <Settings />
                <span className="sr-only">Project settings</span>
              </Link>
            </Button>
            <ProjectTabs projectId={project.id} />
          </>
        }
        badge="Project overview"
        description="See the live event stream and forwarding targets in one place, then jump deeper only when you need settings or forensics."
        eyebrow="Project workspace"
        title={project.name}
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Ingest endpoint</CardTitle>
            <CardDescription>
              Send your source webhooks to this stable public endpoint.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-[1rem] border border-border/70 bg-background/60 px-4 py-3 font-mono text-sm text-foreground">
              {getProjectIngestUrl(project.projectKey)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project routing</CardTitle>
            <CardDescription>
              Targets below receive live deliveries and can also be used for
              manual replay.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Use the settings button only for configuration changes. Daily work
              stays here.
            </p>
            <Button asChild variant="outline">
              <Link href={`/dashboard/projects/${project.id}/events`}>
                Open full event explorer
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 2xl:grid-cols-[0.9fr_1.1fr]">
        <div>
          <ForwardingTargetsPanel projectId={project.id} />
        </div>
        <div>
          <WebhookEventList projectId={project.id} />
        </div>
      </div>
    </main>
  );
};

export default ProjectOverviewPage;
