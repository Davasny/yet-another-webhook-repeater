export const isOrganizationOwnerRole = (role: string) => {
  const normalizedRoles = role
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter((value) => value.length > 0);

  return normalizedRoles.includes("owner");
};
