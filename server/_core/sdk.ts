import { AXIOS_TIMEOUT_MS, COOKIE_NAME } from "@shared/const";
import { ForbiddenError } from "@shared/_core/errors";
import axios, { type AxiosInstance } from "axios";
import type { Request } from "express";
import { SignJWT, jwtVerify } from "jose";
import { randomUUID } from "node:crypto";
import type { User } from "../../drizzle/schema";
import * as db from "../db";
import { ENV } from "./env";
import { identityEvent, LEGACY_OWNER_ACCEPT_UNTIL_MS, OWNER_IDLE_MS, OWNER_SESSION_MS, revokeIdentitySession, uniqueIdentityCookie, useIdentitySession } from "../identitySecurity";
import type {
  ExchangeTokenRequest,
  ExchangeTokenResponse,
  GetUserInfoResponse,
  GetUserInfoWithJwtRequest,
  GetUserInfoWithJwtResponse,
} from "./types/manusTypes";
// Utility function
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;

export type SessionPayload = {
  openId: string;
  appId: string;
  name: string;
};

const EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
const GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
const GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;

class OAuthService {
  constructor(private client: ReturnType<typeof axios.create>) {
    if (!ENV.oAuthServerUrl) {
      identityEvent("owner_oauth", "unavailable");
    }
  }

  private decodeState(state: string): string {
    const redirectUri = atob(state);
    return redirectUri;
  }

  async getTokenByCode(
    code: string,
    state: string
  ): Promise<ExchangeTokenResponse> {
    const payload: ExchangeTokenRequest = {
      clientId: ENV.appId,
      grantType: "authorization_code",
      code,
      redirectUri: this.decodeState(state),
    };

    const { data } = await this.client.post<ExchangeTokenResponse>(
      EXCHANGE_TOKEN_PATH,
      payload
    );

    return data;
  }

  async getUserInfoByToken(
    token: ExchangeTokenResponse
  ): Promise<GetUserInfoResponse> {
    const { data } = await this.client.post<GetUserInfoResponse>(
      GET_USER_INFO_PATH,
      {
        accessToken: token.accessToken,
      }
    );

    return data;
  }
}

const createOAuthHttpClient = (): AxiosInstance =>
  axios.create({
    baseURL: ENV.oAuthServerUrl,
    timeout: AXIOS_TIMEOUT_MS,
  });

class SDKServer {
  private readonly client: AxiosInstance;
  private readonly oauthService: OAuthService;

  constructor(client: AxiosInstance = createOAuthHttpClient()) {
    this.client = client;
    this.oauthService = new OAuthService(this.client);
  }

  private deriveLoginMethod(
    platforms: unknown,
    fallback: string | null | undefined
  ): string | null {
    if (fallback && fallback.length > 0) return fallback;
    if (!Array.isArray(platforms) || platforms.length === 0) return null;
    const set = new Set<string>(
      platforms.filter((p): p is string => typeof p === "string")
    );
    if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
    if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
    if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
    if (
      set.has("REGISTERED_PLATFORM_MICROSOFT") ||
      set.has("REGISTERED_PLATFORM_AZURE")
    )
      return "microsoft";
    if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
    const first = Array.from(set)[0];
    return first ? first.toLowerCase() : null;
  }

  /**
   * Exchange OAuth authorization code for access token
   * @example
   * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
   */
  async exchangeCodeForToken(
    code: string,
    state: string
  ): Promise<ExchangeTokenResponse> {
    return this.oauthService.getTokenByCode(code, state);
  }

  /**
   * Get user information using access token
   * @example
   * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
   */
  async getUserInfo(accessToken: string): Promise<GetUserInfoResponse> {
    const data = await this.oauthService.getUserInfoByToken({
      accessToken,
    } as ExchangeTokenResponse);
    const loginMethod = this.deriveLoginMethod(
      (data as any)?.platforms,
      (data as any)?.platform ?? data.platform ?? null
    );
    return {
      ...(data as any),
      platform: loginMethod,
      loginMethod,
    } as GetUserInfoResponse;
  }

  private getSessionSecret() {
    const secret = ENV.cookieSecret;
    if (!secret || !ENV.appId) throw ForbiddenError("Authentication unavailable");
    return new TextEncoder().encode(secret);
  }

  /**
   * Create a session token for a Manus user openId
   * @example
   * const sessionToken = await sdk.createSessionToken(userInfo.openId);
   */
  async createSessionToken(
    openId: string,
    options: { expiresInMs?: number; name?: string } = {}
  ): Promise<string> {
    return this.signSession(
      {
        openId,
        appId: ENV.appId,
        name: options.name || "",
      },
      options
    );
  }

  async signSession(
    payload: SessionPayload,
    options: { expiresInMs?: number } = {}
  ): Promise<string> {
    const issuedAt = Date.now();
    if (!payload.openId || payload.appId !== ENV.appId) throw ForbiddenError("Invalid application binding");
    const purpose = payload.openId === ENV.ownerOpenId ? "owner" : "manus-user";
    const requested = options.expiresInMs ?? OWNER_SESSION_MS;
    if (!Number.isFinite(requested) || requested <= 0) throw ForbiddenError("Invalid session lifetime");
    const expiresInMs = Math.min(requested, OWNER_SESSION_MS);
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1000);
    const secretKey = this.getSessionSecret();

    const token = await new SignJWT({
      openId: payload.openId,
      appId: payload.appId,
      name: payload.name,
      purpose,
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setIssuer("UOIA-manus-session-v2").setAudience(ENV.appId).setSubject(payload.openId)
      .setJti(randomUUID()).setIssuedAt()
      .setExpirationTime(expirationSeconds)
      .sign(secretKey);
    await useIdentitySession({ token, purpose, principal: payload.openId, binding: `${ENV.appId}:${purpose}`, expiresAtMs: expirationSeconds * 1000, idleMs: OWNER_IDLE_MS, allowAdoption: true });
    return token;
  }

  async verifySession(
    cookieValue: string | undefined | null
  ): Promise<{ openId: string; appId: string; name: string } | null> {
    if (!cookieValue || cookieValue.length > 4096) return null;

    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"],
      });
      const { openId, appId, name } = payload as Record<string, unknown>;
      const now = Date.now();
      if (!isNonEmptyString(openId) || appId !== ENV.appId || !ENV.appId || typeof name !== "string" || typeof payload.exp !== "number") return null;
      const purpose = openId === ENV.ownerOpenId ? "owner" : "manus-user";
      const modern = payload.iss === "UOIA-manus-session-v2";
      if (modern) {
        if (payload.aud !== ENV.appId || payload.sub !== openId || payload.purpose !== purpose || typeof payload.jti !== "string" || !payload.jti || typeof payload.iat !== "number" || payload.iat * 1000 > now || payload.exp <= payload.iat || (payload.exp - payload.iat) * 1000 > OWNER_SESSION_MS) return null;
      } else {
        // One bounded compatibility window for the already legitimate designated owner.
        // No other app, non-owner, purpose-bearing or foreign-issuer legacy token is adopted.
        if (purpose !== "owner" || !ENV.ownerOpenId || now >= LEGACY_OWNER_ACCEPT_UNTIL_MS || payload.iss !== undefined || payload.aud !== undefined || payload.purpose !== undefined || payload.iat !== undefined) return null;
      }
      const expiresAtMs = modern ? payload.exp * 1000 : Math.min(payload.exp * 1000, now + OWNER_SESSION_MS, LEGACY_OWNER_ACCEPT_UNTIL_MS);
      if (!await useIdentitySession({ token: cookieValue, purpose, principal: openId, binding: `${ENV.appId}:${purpose}`, expiresAtMs, idleMs: OWNER_IDLE_MS, allowAdoption: !modern })) return null;
      return { openId, appId: ENV.appId, name };
    } catch {
      return null;
    }
  }

  async revokeRequestSession(req: Request) {
    const token = uniqueIdentityCookie(req, COOKIE_NAME);
    if (!token) return;
    // Verify the signature independently of active-session state, so logout is idempotent.
    let payload;
    try { ({ payload } = await jwtVerify(token, this.getSessionSecret(), { algorithms: ["HS256"] })); } catch { return; }
    if (typeof payload.openId !== "string" || payload.appId !== ENV.appId || typeof payload.exp !== "number") return;
    const purpose = payload.openId === ENV.ownerOpenId ? "owner" : "manus-user";
    await revokeIdentitySession({ token, purpose, principal: payload.openId, binding: `${ENV.appId}:${purpose}`, expiresAtMs: payload.exp * 1000, idleMs: OWNER_IDLE_MS });
  }

  async getUserInfoWithJwt(
    jwtToken: string
  ): Promise<GetUserInfoWithJwtResponse> {
    const payload: GetUserInfoWithJwtRequest = {
      jwtToken,
      projectId: ENV.appId,
    };

    const { data } = await this.client.post<GetUserInfoWithJwtResponse>(
      GET_USER_INFO_WITH_JWT_PATH,
      payload
    );

    const loginMethod = this.deriveLoginMethod(
      (data as any)?.platforms,
      (data as any)?.platform ?? data.platform ?? null
    );
    return {
      ...(data as any),
      platform: loginMethod,
      loginMethod,
    } as GetUserInfoWithJwtResponse;
  }

  async authenticateRequest(req: Request): Promise<User> {
    // Regular authentication flow
    const sessionCookie = uniqueIdentityCookie(req, COOKIE_NAME);
    const session = await this.verifySession(sessionCookie);

    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }

    const sessionUserId = session.openId;
    const signedInAt = new Date();
    let user = await db.getUserByOpenId(sessionUserId);

    // If user not in DB, sync from OAuth server automatically
    if (!user) {
      try {
        const userInfo = await this.getUserInfoWithJwt(sessionCookie ?? "");
        if (userInfo.openId !== sessionUserId) throw ForbiddenError("Invalid identity binding");
        await db.upsertUser({
          openId: userInfo.openId,
          name: userInfo.name || null,
          email: userInfo.email ?? null,
          loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
          lastSignedIn: signedInAt,
        });
        user = await db.getUserByOpenId(userInfo.openId);
      } catch {
        identityEvent("owner_sync", "unavailable");
        throw ForbiddenError("Failed to sync user info");
      }
    }

    if (!user) {
      throw ForbiddenError("User not found");
    }

    await db.upsertUser({
      openId: user.openId,
      lastSignedIn: signedInAt,
    });

    return user;
  }
}

export const sdk = new SDKServer();
