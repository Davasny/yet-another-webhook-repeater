import Link from "next/link";

import { PageHeader } from "@/components/shell/PageHeader";
import { Button } from "@/components/ui/button";
import { ProjectsDashboard } from "@/features/projects/components/ProjectsDashboard";

const DashboardPage = () => {
  return (
    <main className="flex flex-col gap-6">
      <PageHeader
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/cli/device">CLI approvals</Link>
            </Button>
            <Button asChild>
              <Link href="#projects">Open projects</Link>
            </Button>
          </>
        }
        badge="Live workspace"
        breadcrumbItems={[{ href: "/dashboard", label: "Dashboard" }]}
        description="Jump straight into projects, inspect traffic, and manage webhook flows without dashboard filler."
        eyebrow="Overview"
        title="Webhook operations, redesigned"
      />
      <div id="projects">
        <ProjectsDashboard />
      </div>
    </main>
  );
};

export default DashboardPage;
