export const createDefaultOrganizationName = (
  userName: string,
  userEmail: string,
) => {
  const trimmedUserName = userName.trim();

  if (trimmedUserName.length > 0) {
    return `${trimmedUserName}'s Organization`;
  }

  const localPart = userEmail.split("@")[0]?.trim();

  if (localPart && localPart.length > 0) {
    return `${localPart}'s Organization`;
  }

  return "My Organization";
};
