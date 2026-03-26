import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shell/PageHeader";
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
        actions={null}
        badge="Project settings"
        breadcrumbItems={[
          { href: "/dashboard", label: "Dashboard" },
          { href: `/dashboard/projects/${project.id}`, label: project.name },
          { label: "Settings" },
        ]}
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
