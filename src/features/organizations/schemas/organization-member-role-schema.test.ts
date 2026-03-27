import { describe, expect, it } from "vitest";

import { organizationMemberRoleSchema } from "./organization-member-role-schema";

describe("organizationMemberRoleSchema", () => {
  it("accepts owner and member roles", () => {
    expect(organizationMemberRoleSchema.parse("owner")).toBe("owner");
    expect(organizationMemberRoleSchema.parse("member")).toBe("member");
  });

  it("rejects admin role", () => {
    expect(() => organizationMemberRoleSchema.parse("admin")).toThrowError();
  });
});
