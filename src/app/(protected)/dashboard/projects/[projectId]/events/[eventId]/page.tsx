import Link from "next/link";
import { notFound } from "next/navigation";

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
    <main className="stack-lg">
      <div className="stack-sm">
        <Link href={`/dashboard/projects/${project.id}/events`}>
          Back to events
        </Link>
        <h1>Event {routeParams.eventId}</h1>
      </div>
      <WebhookEventDetail
        eventId={routeParams.eventId}
        projectId={project.id}
      />
    </main>
  );
};

export default ProjectEventDetailPage;
