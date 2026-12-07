import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { requireActiveStaff, requireStaffMutationOrigin } from "./staffSessionSecurity";
import { beginMfaEnrollment, confirmMfaEnrollment, mfaEnabled, resetMfaEnrollment } from "./identityMfa";
import { finishGoogleMfa } from "./identityGoogleMfa";
import { identityUnavailable, loginFailure, reservePasswordAttempt } from "./identitySecurity";
import type { Request } from "express";

const secured = publicProcedure.use(async ({ ctx, next, type }) => {
  if (type === "mutation") requireStaffMutationOrigin(ctx.req);
  ctx.res.setHeader("Cache-Control", "private, no-store");
  const staff = await requireActiveStaff(ctx.req);
  if (staff.authenticatedAtMs + 5 * 60 * 1000 <= Date.now()) throw loginFailure();
  return next({ ctx: { ...ctx, identityStaff: staff } });
});
async function limited(email: string, req: Request) {
  const attempt = await reservePasswordAttempt(email, req);
  if (!attempt.allowed) throw loginFailure();
}
async function safe<T>(operation: () => Promise<T>) {
  try { return await operation(); } catch (error) {
    if (error && typeof error === "object" && "code" in error && (error.code === "UNAUTHORIZED" || error.code === "FORBIDDEN")) throw error;
    throw identityUnavailable();
  }
}
export const identityMfaRouter = router({
  status: secured.query(({ ctx }) => safe(async () => ({ enabled: await mfaEnabled(ctx.identityStaff.email) }))),
  begin: secured.mutation(({ ctx }) => safe(async () => {
    await limited(ctx.identityStaff.email, ctx.req);
    return beginMfaEnrollment(ctx.identityStaff.email);
  })),
  confirm: secured.input(z.object({ code: z.string().regex(/^\d{6}$/) })).mutation(({ ctx, input }) => safe(async () => {
    await limited(ctx.identityStaff.email, ctx.req);
    return confirmMfaEnrollment(ctx.identityStaff.email, input.code);
  })),
  reset: secured.input(z.object({ code: z.string().min(6).max(64) })).mutation(({ ctx, input }) => safe(async () => {
    await limited(ctx.identityStaff.email, ctx.req);
    await resetMfaEnrollment(ctx.identityStaff.email, input.code);
    return { success: true };
  })),
  googleComplete: publicProcedure.input(z.object({ code: z.string().min(6).max(64) })).mutation(({ ctx, input }) => safe(async () => {
    requireStaffMutationOrigin(ctx.req);
    ctx.res.setHeader("Cache-Control", "private, no-store");
    return finishGoogleMfa(ctx.req, ctx.res, input.code);
  })),
});
