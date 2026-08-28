import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const clientSourceRoot = resolve(process.cwd(), "client/src");
const cmsLayoutSource = readFileSync(resolve(clientSourceRoot, "components/CMSLayout.tsx"), "utf8");

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? sourceFiles(path) : /\.(tsx|ts)$/.test(name) ? [path] : [];
  });
}

describe("staff access regressions", () => {
  it("uses the staff JWT session for CMS authentication", () => {
    expect(cmsLayoutSource).toContain("trpc.staffAuth.me.useQuery");
    expect(cmsLayoutSource).toContain("/admin/login");
  });

  it("does not render Select items with empty values", () => {
    const emptyValuePattern = /<Select(?:Item|\.Item)\b[^>]*\bvalue=""/;
    const matches = sourceFiles(clientSourceRoot).filter((path) => emptyValuePattern.test(readFileSync(path, "utf8")));
    expect(matches).toEqual([]);
  });
});
