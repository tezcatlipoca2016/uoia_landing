import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import {
  academyAccessCodesVersion,
  academyAccessConfigured,
  matchesAcademyAccessCode,
} from "./academyAccessConfig";
import {
  ACADEMY_TICKET_ISSUER,
  ACADEMY_TICKET_SECONDS,
  ACADEMY_TOOL_IDS,
  academyAccessError,
  academyAccessFailureLimiter,
  academyAccessPublicJwk,
  clearAcademyAccessCookie,
  readAcademyAccessSession,
  requireAcademyAccessOrigin,
  setAcademyAccessCookie,
  signAcademyAccessSession,
  signAcademyLaunch,
} from "./academyAccessSecurity";

const privateProcedure = publicProcedure.use(({ ctx, next }) => {
  ctx.res.setHeader("Cache-Control", "private, no-store");
  return next();
});
const sameOriginProcedure = privateProcedure.use(({ ctx, next }) => {
  requireAcademyAccessOrigin(ctx.req);
  return next();
});
function requireConfigured() {
  if (!academyAccessConfigured())
    throw academyAccessError(
      "PRECONDITION_FAILED",
      "School access is temporarily unavailable. Please contact your teacher."
    );
}

export const academyAccessRouter = router({
  status: privateProcedure.query(async ({ ctx }) => {
    const configured = academyAccessConfigured();
    const session = configured ? await readAcademyAccessSession(ctx.req) : null;
    return {
      configured,
      unlocked: Boolean(session),
      expiresAtMs: session?.expiresAtMs ?? null,
    };
  }),
  unlock: sameOriginProcedure
    .input(z.object({ code: z.string().min(1).max(128) }).strict())
    .mutation(async ({ ctx, input }) => {
      requireConfigured();
      academyAccessFailureLimiter.assertAllowed(ctx.req);
      if (!matchesAcademyAccessCode(input.code)) {
        academyAccessFailureLimiter.recordFailure(ctx.req);
        throw academyAccessError(
          "UNAUTHORIZED",
          "That school access code was not recognized. Please ask your teacher."
        );
      }
      const session = await signAcademyAccessSession();
      setAcademyAccessCookie(ctx.req, ctx.res, session.token);
      academyAccessFailureLimiter.clear(ctx.req);
      return { unlocked: true as const, expiresAtMs: session.expiresAtMs };
    }),
  lock: sameOriginProcedure.mutation(({ ctx }) => {
    clearAcademyAccessCookie(ctx.req, ctx.res);
    return { unlocked: false as const };
  }),
  launch: sameOriginProcedure
    .input(z.object({ toolId: z.enum(ACADEMY_TOOL_IDS) }).strict())
    .mutation(async ({ ctx, input }) => {
      requireConfigured();
      const session = await readAcademyAccessSession(ctx.req);
      if (!session)
        throw academyAccessError(
          "UNAUTHORIZED",
          "Enter your school access code to continue."
        );
      return signAcademyLaunch(session, input.toolId);
    }),
  publicKey: publicProcedure
    .use(({ ctx, next }) => {
      ctx.res.setHeader("Cache-Control", "no-store");
      return next();
    })
    .query(() => {
      requireConfigured();
      return {
        jwk: academyAccessPublicJwk(),
        codesVersion: academyAccessCodesVersion(),
        issuer: ACADEMY_TICKET_ISSUER,
        audiences: [...ACADEMY_TOOL_IDS],
        ticketLifetimeSeconds: ACADEMY_TICKET_SECONDS,
      };
    }),
});
