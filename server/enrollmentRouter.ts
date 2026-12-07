import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  enrollmentAccessInput,
  enrollmentVerifyInput,
  enrollmentProfileInput,
  enrollmentSubmitInput,
} from "../shared/fullEnrollment";
import { publicProcedure, router } from "./_core/trpc";
import {
  clearEnrollmentCookie,
  enrollmentError,
  requireEnrollmentOrigin,
  setEnrollmentCookie,
  revokeEnrollmentSession,
} from "./enrollmentSecurity";
import {
  getEnrollmentMine,
  removeEnrollmentDocument,
  requestEnrollmentAccess,
  requireEnrollmentFamily,
  saveEnrollmentProfile,
  staffGetEnrollmentPacket,
  staffReviewEnrollmentPacket,
  submitEnrollmentPacket,
  verifyEnrollmentAccess,
} from "./enrollmentService";

// Do not surface raw database/storage/provider exceptions (which may contain confidential values).
async function safe<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof TRPCError) throw error;
    throw enrollmentError("INTERNAL_SERVER_ERROR");
  }
}
const mutation = publicProcedure.use(({ ctx, next }) => {
  requireEnrollmentOrigin(ctx.req);
  ctx.res.setHeader("Cache-Control", "no-store");
  return next();
});
const query = publicProcedure.use(({ ctx, next }) => {
  ctx.res.setHeader("Cache-Control", "no-store");
  return next();
});
export const enrollmentRouter = router({
  requestAccess: mutation
    .input(enrollmentAccessInput)
    .mutation(({ ctx, input }) =>
      safe(() => requestEnrollmentAccess(ctx.req, input))
    ),
  verifyAccess: mutation
    .input(enrollmentVerifyInput)
    .mutation(({ ctx, input }) =>
      safe(async () => {
        const token = await verifyEnrollmentAccess(ctx.req, input);
        setEnrollmentCookie(ctx.req, ctx.res, token);
        return { success: true } as const;
      })
    ),
  getMine: query.query(({ ctx }) => safe(() => getEnrollmentMine(ctx.req))),
  saveProfile: mutation
    .input(enrollmentProfileInput)
    .mutation(({ ctx, input }) =>
      safe(async () =>
        saveEnrollmentProfile(await requireEnrollmentFamily(ctx.req), input)
      )
    ),
  removeDocument: mutation
    .input(z.object({ documentId: z.string().uuid() }).strict())
    .mutation(({ ctx, input }) =>
      safe(async () =>
        removeEnrollmentDocument(
          await requireEnrollmentFamily(ctx.req),
          input.documentId
        )
      )
    ),
  submit: mutation
    .input(enrollmentSubmitInput)
    .mutation(({ ctx }) =>
      safe(async () =>
        submitEnrollmentPacket(await requireEnrollmentFamily(ctx.req))
      )
    ),
  logout: mutation.mutation(async ({ ctx }) => {
    await safe(() => revokeEnrollmentSession(ctx.req));
    clearEnrollmentCookie(ctx.req, ctx.res);
    return { success: true } as const;
  }),
  staffGet: query
    .input(z.object({ applicationId: z.number().int().positive() }).strict())
    .query(({ ctx, input }) =>
      safe(() => staffGetEnrollmentPacket(ctx, input.applicationId))
    ),
  staffReview: mutation
    .input(
      z
        .object({
          applicationId: z.number().int().positive(),
          status: z.enum(["changes_requested", "verified"]),
          note: z.string().trim().max(2000),
        })
        .strict()
    )
    .mutation(({ ctx, input }) =>
      safe(() => staffReviewEnrollmentPacket(ctx, input))
    ),
});
