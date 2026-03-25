export const createProjectSlug = (name: string, suffix: string) => {
  const baseSlug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

  const safeBaseSlug = baseSlug.length > 0 ? baseSlug : "project";

  return `${safeBaseSlug}-${suffix.toLowerCase()}`;
};
