import { uuidv7 } from "uuidv7";

import { auth } from "@/features/auth/lib/auth";
import { createOrganizationSlug } from "@/features/organizations/lib/create-organization-slug";
import type { CreateOrganizationInput } from "@/features/organizations/schemas/create-organization-input-schema";

export const createOrganizationForUser = async (
  headers: Headers,
  userId: string,
  input: CreateOrganizationInput,
) => {
  const slugSuffix = uuidv7().slice(0, 8);

  const organization = await auth.api.createOrganization({
    headers,
    body: {
      createdByUserId: userId,
      keepCurrentActiveOrganization: true,
      name: input.name,
      slug: createOrganizationSlug(input.name, slugSuffix),
      userId,
    },
  });

  return {
    createdAt: organization.createdAt,
    id: organization.id,
    name: organization.name,
    slug: organization.slug,
  };
};
