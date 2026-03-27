import { z } from "zod";

export const removeOrganizationMemberInputSchema = z.object({
  memberId: z.string().min(1).max(200),
});

export type RemoveOrganizationMemberInput = z.infer<
  typeof removeOrganizationMemberInputSchema
>;
