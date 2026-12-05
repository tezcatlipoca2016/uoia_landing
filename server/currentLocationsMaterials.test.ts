import { readdirSync, readFileSync } from "node:fs";
import { resolve, relative } from "node:path";
import { createServer, type Server } from "node:http";
import express from "express";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { registerFamilyMaterialRedirects, UPDATED_FAMILY_MATERIALS } from "./familyMaterialRedirects";

const root = process.cwd();
const source = (path: string) => readFileSync(resolve(root, path), "utf8");
function currentSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return currentSourceFiles(path);
    // The disconnected original program is retained only as a restoration archive.
    if (relative(root, path) === "client/src/pages/GapYear.tsx") return [];
    return /\.(ts|tsx|json|css|html)$/.test(path) && !/\.(test|spec)\.tsx?$/.test(path) ? [path] : [];
  });
}

let server: Server;
let base: string;
beforeAll(async () => {
  const app = express();
  registerFamilyMaterialRedirects(app);
  app.use((_req, res) => res.status(200).send("unaffected storage or page"));
  server = createServer(app);
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing test server port");
  base = `http://127.0.0.1:${address.port}`;
});
afterAll(async () => {
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

describe("current academy locations and family materials", () => {
  it("does not advertise Dallas in current website copy, staff selectors, or company guidance", () => {
    for (const directory of ["client/src", "server", "shared"]) {
      for (const path of currentSourceFiles(resolve(root, directory))) {
        expect(readFileSync(path, "utf8"), relative(root, path)).not.toMatch(/\bdallas\b/i);
      }
    }
  });
  it("uses the same revised English and Spanish kits in downloads, slideshow and admission emails", () => {
    for (const path of ["client/src/components/ParentResourcesCard.tsx", "client/src/components/VisitExperienceSlideshow.tsx", "server/admissionsFamilyResources.ts"]) {
      for (const [oldPath, updatedPath] of Object.entries(UPDATED_FAMILY_MATERIALS)) {
        expect(source(path), path).toContain(updatedPath);
        expect(source(path), path).not.toContain(oldPath);
      }
    }
    const startup = source("server/_core/index.ts");
    expect(startup.indexOf("registerFamilyMaterialRedirects(app)")).toBeLessThan(startup.indexOf("registerStorageProxy(app)"));
  });
  it("keeps exactly the two approved locations in the About and Contact location cards", () => {
    expect(source("client/src/pages/About.tsx")).toContain("Two Global Campuses");
    const contact = source("client/src/pages/Contact.tsx");
    const campuses = contact.slice(contact.indexOf("const CAMPUSES"), contact.indexOf("];", contact.indexOf("const CAMPUSES")));
    expect(campuses.match(/city:/g)).toHaveLength(2);
    expect(campuses).toContain('city: "Mérida"');
    expect(campuses).toContain('city: "Denver"');
  });
  it.each(Object.entries(UPDATED_FAMILY_MATERIALS))("redirects the previously shared %s to its revised edition", async (previousPath, updatedPath) => {
    for (const suffix of ["", "?download=1"]) {
      const response = await fetch(base + previousPath + suffix, { redirect: "manual" });
      expect(response.status).toBe(302);
      expect(response.headers.get("location")).toBe(updatedPath);
      expect(response.headers.get("cache-control")).toBe("no-store");
    }
  });
  it("supports HEAD on older downloads without returning a body", async () => {
    const previousPath = Object.keys(UPDATED_FAMILY_MATERIALS)[0];
    const response = await fetch(base + previousPath, { method: "HEAD", redirect: "manual" });
    expect(response.status).toBe(302);
    expect(await response.text()).toBe("");
  });
  it.each(["/", "/contact", "/manus-storage/other-material.pdf", ...Object.values(UPDATED_FAMILY_MATERIALS)])("leaves unrelated/current download %s unaffected", async path => {
    const response = await fetch(base + path, { redirect: "manual" });
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("unaffected storage or page");
  });
});
