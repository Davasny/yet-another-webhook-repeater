import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const currentFilePath = fileURLToPath(import.meta.url);
const repositoryRoot = resolve(dirname(currentFilePath), "..", "..");

const includeFileExtension = (filePath: string) => {
  const extension = extname(filePath);

  return extension === ".ts" || extension === ".tsx";
};

const listSourceFiles = (directoryPath: string): string[] => {
  const entries = readdirSync(directoryPath);

  return entries.flatMap((entry) => {
    const fullPath = join(directoryPath, entry);
    const stats = statSync(fullPath);

    if (stats.isDirectory()) {
      return listSourceFiles(fullPath);
    }

    return includeFileExtension(fullPath) ? [fullPath] : [];
  });
};

describe("project detail route wiring", () => {
  it("keeps canonical project detail route at /projects/:id", () => {
    const projectDetailPagePath = join(
      repositoryRoot,
      "src/app/(protected)/projects/[projectId]/page.tsx",
    );

    expect(existsSync(projectDetailPagePath)).toBe(true);
  });

  it("removes legacy /dashboard/projects/:id route declaration", () => {
    const legacyProjectDetailPagePath = join(
      repositoryRoot,
      "src/app/(protected)/dashboard/projects/[projectId]/page.tsx",
    );

    expect(existsSync(legacyProjectDetailPagePath)).toBe(false);
  });

  it("removes /dashboard/projects links from source files", () => {
    const sourceFiles = listSourceFiles(join(repositoryRoot, "src"));
    const filePathsWithLegacyProjectLink = sourceFiles.filter((filePath) => {
      if (filePath.endsWith("project-detail-route.test.ts")) {
        return false;
      }

      const fileContent = readFileSync(filePath, "utf8");

      return fileContent.includes("/dashboard/projects/");
    });

    expect(filePathsWithLegacyProjectLink).toStrictEqual([]);
  });
});
