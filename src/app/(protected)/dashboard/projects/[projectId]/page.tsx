import { Settings } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shell/PageHeader";
import { Button } from "@/components/ui/button";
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
    <main className="flex flex-col gap-4">
      <PageHeader
        actions={
          <Button asChild size="icon" variant="outline">
            <Link href={`/dashboard/projects/${project.id}/settings`}>
              <Settings />
              <span className="sr-only">Project settings</span>
            </Link>
          </Button>
        }
        badge="Project"
        breadcrumbItems={[
          { href: "/dashboard", label: "Dashboard" },
          { label: project.name },
        ]}
        description={getProjectIngestUrl(project.projectKey)}
        eyebrow="Workspace"
        title={project.name}
      />

      <div className="grid gap-4 2xl:grid-cols-[1fr_320px]">
        <WebhookEventList projectId={project.id} />
        <ForwardingTargetsPanel projectId={project.id} variant="cards" />
      </div>
    </main>
  );
};

export default ProjectOverviewPage;
