import { describe, expect, it } from "vitest";

import { updateOrganizationInputSchema } from "./update-organization-input-schema";

describe("updateOrganizationInputSchema", () => {
  it("accepts trimmed names within bounds", () => {
    const result = updateOrganizationInputSchema.parse({
      name: "  Acme Workspace  ",
    });

    expect(result.name).toBe("Acme Workspace");
  });

  it("rejects names shorter than 2 characters", () => {
    expect(() => updateOrganizationInputSchema.parse({ name: "a" })).toThrow();
  });

  it("rejects names longer than 64 characters", () => {
    expect(() =>
      updateOrganizationInputSchema.parse({ name: "a".repeat(65) }),
    ).toThrow();
  });
});
