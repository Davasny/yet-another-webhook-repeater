import Link from "next/link";
import { notFound } from "next/navigation";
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
    <main className="stack-lg">
      <div className="stack-sm">
        <Link href="/dashboard">Back to dashboard</Link>
        <h1>{project.name}</h1>
      </div>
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
