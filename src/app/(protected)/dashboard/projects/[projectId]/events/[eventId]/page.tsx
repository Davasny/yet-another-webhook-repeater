import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shell/PageHeader";
import { Button } from "@/components/ui/button";
import { getRequiredSession } from "@/features/auth/lib/get-required-session";
import { resolveCurrentOrganizationFromRequest } from "@/features/organizations/lib/resolve-current-organization";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";
import { WebhookEventDetail } from "@/features/webhook-events/components/WebhookEventDetail";

type ProjectEventDetailPageProps = {
  params: Promise<{
    eventId: string;
    projectId: string;
  }>;
};

const ProjectEventDetailPage = async ({
  params,
}: ProjectEventDetailPageProps) => {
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
          <Button asChild variant="outline">
            <Link href={`/dashboard/projects/${project.id}/events`}>
              Back to events
            </Link>
          </Button>
        }
        badge="Event forensics"
        description="Inspect the request body, replay targets, and every delivery attempt for this specific captured event."
        eyebrow={project.name}
        title={`Event ${routeParams.eventId}`}
      />
      <WebhookEventDetail
        eventId={routeParams.eventId}
        projectId={project.id}
      />
    </main>
  );
};

export default ProjectEventDetailPage;
