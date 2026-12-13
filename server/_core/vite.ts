import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";
import { composeRouteHtmlAsync, registerRouteResources } from "../routeDelivery";

export async function setupVite(app: Express, server: Server) {
  const serverOptions = { middlewareMode: true, hmr: { server }, allowedHosts: true as const };
  const vite = await createViteServer({ ...viteConfig, configFile: false, server: serverOptions, appType: "custom" });
  registerRouteResources(app);
  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return res.status(404).end();
    try {
      const clientTemplate = path.resolve(import.meta.dirname, "../..", "client", "index.html");
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace('src="/src/main.tsx"', `src="/src/main.tsx?v=${nanoid()}"`);
      const page = await vite.transformIndexHtml(req.originalUrl, template);
      const rendered = await composeRouteHtmlAsync(page, req.originalUrl);
      res.status(rendered.status).set({ "Content-Type": "text/html", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": rendered.robots }).end(rendered.html);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath = process.env.NODE_ENV === "development" ? path.resolve(import.meta.dirname, "../..", "dist", "public") : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) console.error(`Could not find the build directory: ${distPath}, make sure to build the client first`);
  registerRouteResources(app);
  // Never bypass per-route metadata/privacy delivery via a static index file.
  app.use(express.static(distPath, { index: false, redirect: false }));
  app.use("*", async (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return res.status(404).end();
    try {
      const template = await fs.promises.readFile(path.resolve(distPath, "index.html"), "utf-8");
      const rendered = await composeRouteHtmlAsync(template, req.originalUrl);
      res.status(rendered.status).set({ "Content-Type": "text/html", "Cache-Control": rendered.private ? "no-store" : "no-cache", "Referrer-Policy": "no-referrer", "X-Robots-Tag": rendered.robots }).send(rendered.html);
    } catch (error) {
      next(error);
    }
  });
}
