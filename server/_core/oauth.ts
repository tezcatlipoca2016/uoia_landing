import { COOKIE_NAME } from "@shared/const";
import type { Express, Request, Response } from "express";
import { SignJWT, jwtVerify } from "jose";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { allowedAuthOrigin, consumeOAuthAttempt, createOAuthAttempt, identityDigest, identityEvent, OAUTH_STATE_MS, OWNER_SESSION_MS, uniqueIdentityCookie } from "../identitySecurity";

const key = () => Buffer.from(identityDigest("manus-browser-envelope", "signing"), "hex");
const cookieName = (secure: boolean) => secure ? "__Host-uoia_owner_state" : "uoia_owner_state_local";
const options = (secure: boolean) => ({ httpOnly: true, secure, sameSite: "lax" as const, path: "/" });
export function registerOAuthRoutes(app: Express) {
  // Frontend integration: getLoginUrl must return this relative endpoint with window.location.origin.
  app.get("/api/oauth/start", async (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "private, no-store");
    try {
      const origin = allowedAuthOrigin(req.query.origin, req.headers.host);
      if (req.headers["sec-fetch-site"] === "cross-site") throw new Error();
      const portal = process.env.VITE_OAUTH_PORTAL_URL;
      const appId = process.env.VITE_APP_ID;
      if (!portal || !appId) throw new Error();
      const destination = new URL(`${portal.replace(/\/$/, "")}/app-auth`);
      if (destination.protocol !== "https:") throw new Error();
      const attempt = await createOAuthAttempt("manus-owner");
      const redirectUri = `${origin}/api/oauth/callback`;
      const token = await new SignJWT({ state: attempt.state, browser: attempt.browser, redirectUri, appId })
        .setProtectedHeader({ alg: "HS256", typ: "JWT" }).setIssuer("UOIA-owner-state").setAudience(appId).setIssuedAt().setExpirationTime("10m").sign(key());
      res.cookie(cookieName(origin.startsWith("https:")), token, { ...options(origin.startsWith("https:")), maxAge: OAUTH_STATE_MS });
      destination.searchParams.set("appId", appId);
      destination.searchParams.set("redirectUri", redirectUri);
      destination.searchParams.set("state", attempt.state);
      destination.searchParams.set("type", "signIn");
      res.redirect(destination.toString());
    } catch {
      identityEvent("owner_oauth", "unavailable");
      res.status(503).json({ error: "Sign-in is temporarily unavailable" });
    }
  });
  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "private, no-store");
    try {
      const cookie = uniqueIdentityCookie(req, cookieName(true)) ?? uniqueIdentityCookie(req, cookieName(false));
      if (!cookie || typeof req.query.code !== "string" || !req.query.code || req.query.code.length > 4096 || typeof req.query.state !== "string") throw new Error();
      const { payload } = await jwtVerify(cookie, key(), { algorithms: ["HS256"], issuer: "UOIA-owner-state", audience: process.env.VITE_APP_ID, requiredClaims: ["iat", "exp"], maxTokenAge: "10m" });
      if (payload.appId !== process.env.VITE_APP_ID || typeof payload.redirectUri !== "string" || typeof payload.state !== "string" || typeof payload.browser !== "string" || payload.state !== req.query.state) throw new Error();
      const redirect = new URL(payload.redirectUri);
      const origin = allowedAuthOrigin(redirect.origin, req.headers.host);
      if (payload.redirectUri !== `${origin}/api/oauth/callback`) throw new Error();
      res.clearCookie(cookieName(origin.startsWith("https:")), options(origin.startsWith("https:")));
      if (!await consumeOAuthAttempt(payload.state, payload.browser, "manus-owner")) throw new Error();
      // Manus token endpoint requires exact redirectUri, not the opaque callback state.
      const tokenResponse = await sdk.exchangeCodeForToken(req.query.code, Buffer.from(payload.redirectUri).toString("base64"));
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
      if (!userInfo.openId) throw new Error();
      await db.upsertUser({ openId: userInfo.openId, name: userInfo.name || null, email: userInfo.email ?? null, loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null, lastSignedIn: new Date() });
      const sessionToken = await sdk.createSessionToken(userInfo.openId, { name: userInfo.name || "", expiresInMs: OWNER_SESSION_MS });
      res.cookie(COOKIE_NAME, sessionToken, { ...getSessionCookieOptions(req), maxAge: OWNER_SESSION_MS });
      identityEvent("owner_oauth", "success");
      res.redirect(302, "/");
    } catch {
      identityEvent("owner_oauth", "denied");
      res.status(403).json({ error: "Invalid or expired sign-in. Please start again." });
    }
  });
}
