import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shell/page-header";
import { getRequiredSession } from "@/features/auth/lib/get-required-session";
import { resolveCurrentOrganizationFromRequest } from "@/features/organizations/lib/resolve-current-organization";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";
import { WebhookEventDetail } from "@/features/webhook-events/components/webhook-event-detail";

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
        actions={null}
        badge="Event forensics"
        breadcrumbItems={[
          { href: "/dashboard", label: "Dashboard" },
          { href: `/projects/${project.id}`, label: project.name },
          { href: `/projects/${project.id}/events`, label: "Events" },
          { label: `Event ${routeParams.eventId}` },
        ]}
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
