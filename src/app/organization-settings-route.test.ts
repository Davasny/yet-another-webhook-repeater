import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const currentFilePath = fileURLToPath(import.meta.url);
const repositoryRoot = resolve(dirname(currentFilePath), "..", "..");

describe("organization settings navigation", () => {
  it("uses Organization settings label for sidebar item", () => {
    const navigationFilePath = join(
      repositoryRoot,
      "src/components/shell/dashboard-navigation.tsx",
    );
    const navigationFileContent = readFileSync(navigationFilePath, "utf8");

    expect(navigationFileContent).toContain('href: "/organization/settings"');
    expect(navigationFileContent).toContain('label: "Organization settings"');
    expect(navigationFileContent).not.toContain('label: "Organization"');
  });
});
