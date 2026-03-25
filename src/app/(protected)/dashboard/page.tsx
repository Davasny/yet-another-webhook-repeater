import { OrganizationDashboard } from "@/features/organizations/components/OrganizationDashboard";
import { ProjectsDashboard } from "@/features/projects/components/ProjectsDashboard";

const DashboardPage = () => {
  return (
    <main className="stack-lg">
      <div className="stack-sm">
        <h1>Dashboard</h1>
        <p>Identity, organizations, and access control are now active.</p>
      </div>
      <OrganizationDashboard />
      <ProjectsDashboard />
    </main>
  );
};

export default DashboardPage;
