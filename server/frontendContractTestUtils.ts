import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { expect } from "vitest";
import { isMarketingTelemetryAllowed, resolveRoute } from "../shared/routePolicy";

export const source = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");
export const parseTsx = (file: string) => ts.createSourceFile(file, source(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
export function jsxElements(file: ts.SourceFile, tag: string) {
  const found: Array<ts.JsxElement | ts.JsxSelfClosingElement> = [];
  const visit = (node: ts.Node) => {
    if ((ts.isJsxElement(node) && node.openingElement.tagName.getText(file) === tag) || (ts.isJsxSelfClosingElement(node) && node.tagName.getText(file) === tag)) found.push(node);
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}
export function containingDetails(node: ts.Node, file: ts.SourceFile) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (ts.isJsxElement(parent) && parent.openingElement.tagName.getText(file) === "details") return parent;
  }
  return undefined;
}
export function expectCentralOverlayWiring() {
  const app = source("client/src/App.tsx");
  expect(app).toMatch(/resolveRoute\(location\)/);
  expect(app).toMatch(/showOverlays\s*=\s*policy\?\.status\s*===\s*200\s*&&\s*policy\.route\.overlays/);
  expect(app).toMatch(/showOverlays\s*&&[\s\S]*?<NewsletterPopup\s*\/>[\s\S]*?<CompanyChat\s*\/>/);
}
export function expectSensitiveRoute(path: string) {
  expect(resolveRoute(path), path).toMatchObject({ status: 200, route: { privacy: "sensitive", indexable: false, overlays: false } });
  expect(isMarketingTelemetryAllowed(path), path).toBe(false);
}
export function expectNoOverlays(path: string) {
  expect(resolveRoute(path)?.route.overlays, path).toBe(false);
}

/** Mock transport invokes the actual registered GET handler, with no listening
 * socket, fetch, provider or media access. It models Express GET/HEAD matching. */
export function createMockRouteTransport(register: (app: import("express").Express) => void, fallback: string) {
  type Handler = (req: any, res: any, next: () => void) => void;
  const routes: Array<{ pattern: RegExp; handler: Handler }> = [];
  register({ get: (pattern: RegExp, handler: Handler) => { routes.push({ pattern, handler }); } } as unknown as import("express").Express);
  return async (input: string, init: RequestInit = {}): Promise<Response> => {
    const url = new URL(input, "https://mock.invalid");
    const method = (init.method ?? "GET").toUpperCase();
    const headers = new Headers({ "content-type": "text/html; charset=utf-8" });
    const requestHeaders = new Headers(init.headers);
    let status = 200; let body = fallback;
    if (method === "GET" || method === "HEAD") {
      for (const { pattern, handler } of routes) {
        const match = pattern.exec(url.pathname);
        if (!match) continue;
        let next = false;
        const response = {
          status: (value: number) => { status = value; return response; },
          set: (key: string, value: string) => { headers.set(key, value); return response; },
          vary: (key: string) => { headers.set("vary", key); return response; },
          type: (_value: string) => response,
          send: (value: string) => { body = value; return response; },
        };
        handler({ get: (key: string) => requestHeaders.get(key) ?? undefined, params: match.slice(1) }, response, () => { next = true; });
        if (!next) break;
      }
    }
    return new Response(method === "HEAD" ? null : body, { status, headers });
  };
}
