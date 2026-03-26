import { Settings } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shell/PageHeader";
import { Button } from "@/components/ui/button";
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
    <main className="flex flex-col gap-6">
      <PageHeader
        actions={
          <Button asChild size="icon" variant="outline">
            <Link href={`/dashboard/projects/${project.id}/settings`}>
              <Settings />
              <span className="sr-only">Project settings</span>
            </Link>
          </Button>
        }
        badge="Event explorer"
        breadcrumbItems={[
          { href: "/dashboard", label: "Dashboard" },
          { href: `/dashboard/projects/${project.id}`, label: project.name },
          { label: "Events" },
        ]}
        description="Browse captured requests in a calmer timeline with live updates, payload previews, and direct access to event forensics."
        eyebrow="Live traffic"
        title={`${project.name} events`}
      />
      <WebhookEventList projectId={project.id} />
    </main>
  );
};

export default ProjectEventsPage;
