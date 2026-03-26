import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shell/PageHeader";
import { ProjectTabs } from "@/components/shell/ProjectTabs";
import { Button } from "@/components/ui/button";
import { getRequiredSession } from "@/features/auth/lib/get-required-session";
import { resolveCurrentOrganizationFromRequest } from "@/features/organizations/lib/resolve-current-organization";
import { ProjectSettingsForm } from "@/features/projects/components/ProjectSettingsForm";
import { getProjectById } from "@/features/projects/lib/get-project-by-id";

type ProjectSettingsPageProps = {
  params: Promise<{
    projectId: string;
  }>;
};

const ProjectSettingsPage = async ({ params }: ProjectSettingsPageProps) => {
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
            <Button asChild variant="outline">
              <Link href={`/dashboard/projects/${project.id}`}>
                Back to overview
              </Link>
            </Button>
            <ProjectTabs projectId={project.id} />
          </>
        }
        badge="Project settings"
        description="Rename the project, verify its ingest identity, and manage irreversible project-level actions."
        eyebrow="Configuration"
        title={`${project.name} settings`}
      />
      <ProjectSettingsForm
        initialName={project.name}
        projectId={project.id}
        projectKey={project.projectKey}
        signingSecret={project.signingSecret}
      />
    </main>
  );
};

export default ProjectSettingsPage;
