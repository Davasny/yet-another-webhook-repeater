import { PageHeader } from "@/components/shell/page-header";
import { OrganizationGeneralSettings } from "@/features/organizations/components/organization-general-settings";
import { OrganizationMembersSettings } from "@/features/organizations/components/organization-members-settings";

const OrganizationSettingsPage = () => {
  return (
    <main className="flex flex-col gap-6">
      <PageHeader
        actions={null}
        badge="Organization settings"
        breadcrumbItems={[
          { href: "/dashboard", label: "Dashboard" },
          { label: "Organization settings" },
        ]}
        description="Manage workspace access, update member roles, and remove users from this organization."
        eyebrow="Administration"
        title="Organization access"
      />
      <OrganizationGeneralSettings />
      <OrganizationMembersSettings />
    </main>
  );
};

export default OrganizationSettingsPage;
