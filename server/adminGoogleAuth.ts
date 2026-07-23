/**
 * Google OAuth for Admin Login
 * Routes:
 *   GET /api/admin/auth/google          → redirect to Google consent screen
 *   GET /api/admin/auth/google/callback → exchange code, verify whitelist, set staff JWT cookie
 */
import { Router } from "express";
import { google } from "googleapis";
import { getDb } from "./db";
import { adminGoogleAccounts } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { SignJWT } from "jose";

const router = Router();

// ─── helpers ────────────────────────────────────────────────────────────────

function getOAuth2Client(origin: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are not configured.");
  }

  const redirectUri = `${origin}/api/admin/auth/google/callback`;
  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

async function signStaffJwt(payload: {
  id: number;
  email: string;
  name: string | null;
  role: string;
}) {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? "fallback-secret");
  return new SignJWT({ ...payload, loginMethod: "google" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secret);
}

// ─── routes ─────────────────────────────────────────────────────────────────

// Step 1: Redirect to Google
router.get("/api/admin/auth/google", (req, res) => {
  try {
    const origin = req.headers.origin ?? `${req.protocol}://${req.headers.host}`;
    const oauth2Client = getOAuth2Client(origin);

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: ["openid", "email", "profile"],
      state: origin, // pass origin through state so callback can reconstruct redirect URI
      prompt: "select_account",
    });

    res.redirect(authUrl);
  } catch (err: any) {
    console.error("[Google OAuth] initiate error:", err.message);
    res.redirect("/admin/login?error=google_not_configured");
  }
});

// Step 2: Handle callback from Google
router.get("/api/admin/auth/google/callback", async (req, res) => {
  const { code, state, error } = req.query as Record<string, string>;

  if (error) {
    console.error("[Google OAuth] callback error from Google:", error);
    return res.redirect("/admin/login?error=google_denied");
  }

  if (!code) {
    return res.redirect("/admin/login?error=no_code");
  }

  const origin = state ?? `${req.protocol}://${req.headers.host}`;

  try {
    const oauth2Client = getOAuth2Client(origin);
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Get user info from Google
    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const { data: googleUser } = await oauth2.userinfo.get();

    const email = googleUser.email?.toLowerCase();
    const googleId = googleUser.id;
    const name = googleUser.name ?? email ?? "Admin";

    if (!email) {
      return res.redirect("/admin/login?error=no_email");
    }

    // Check whitelist
    const dbInstance = await getDb();
    if (!dbInstance) {
      return res.redirect("/admin/login?error=db_unavailable");
    }
    const [account] = await dbInstance
      .select()
      .from(adminGoogleAccounts)
      .where(eq(adminGoogleAccounts.email, email))
      .limit(1);

    if (!account) {
      console.warn(`[Google OAuth] Rejected login attempt from non-whitelisted email: ${email}`);
      return res.redirect("/admin/login?error=not_whitelisted");
    }

    if (!account.isActive) {
      return res.redirect("/admin/login?error=account_inactive");
    }

    // Update googleId and lastLoginAt
    await dbInstance
      .update(adminGoogleAccounts)
      .set({
        googleId: googleId ?? account.googleId,
        name: name,
        lastLoginAt: new Date(),
      })
      .where(eq(adminGoogleAccounts.id, account.id));

    // Issue staff JWT cookie (same format as password-based staff login)
    const token = await signStaffJwt({
      id: account.id,
      email: account.email,
      name: account.name ?? name,
      role: account.role,
    });

    res.cookie("staff_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 12 * 60 * 60 * 1000, // 12 hours
      path: "/",
    });

    console.log(`[Google OAuth] Admin login successful: ${email} (${account.role})`);
    res.redirect("/admin");
  } catch (err: any) {
    console.error("[Google OAuth] callback processing error:", err.message);
    res.redirect("/admin/login?error=google_failed");
  }
});

export function registerAdminGoogleAuth(app: import("express").Express) {
  app.use(router);
}
