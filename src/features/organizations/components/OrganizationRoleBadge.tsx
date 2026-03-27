import { Badge } from "@/components/ui/badge";

type OrganizationRoleBadgeProps = {
  role: string;
};

export const OrganizationRoleBadge = ({ role }: OrganizationRoleBadgeProps) => {
  const normalizedRole = role.trim().toLowerCase();

  if (normalizedRole === "owner") {
    return <Badge variant="default">{normalizedRole}</Badge>;
  }

  return <Badge variant="secondary">{normalizedRole}</Badge>;
};
