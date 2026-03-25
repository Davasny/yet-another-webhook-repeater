import Link from "next/link";
import { notFound } from "next/navigation";

import { getRequiredSession } from "@/features/auth/lib/get-required-session";
import { resolveCurrentOrganizationFromRequest } from "@/features/organizations/lib/resolve-current-organization";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";
import { WebhookEventList } from "@/features/webhook-events/components/WebhookEventList";

type ProjectEventsPageProps = {
  params: Promise<{
    projectId: string;
  }>;
};

const ProjectEventsPage = async ({ params }: ProjectEventsPageProps) => {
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
        <Link href={`/dashboard/projects/${project.id}`}>Back to project</Link>
        <h1>{project.name} events</h1>
      </div>
      <WebhookEventList projectId={project.id} />
    </main>
  );
};

export default ProjectEventsPage;
