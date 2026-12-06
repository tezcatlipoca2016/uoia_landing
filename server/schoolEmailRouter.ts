import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import {
  getSchoolEmail,
  listSchoolEmails,
  replySchoolEmail,
  schoolEmailAttachment,
  schoolEmailStatus,
} from "./schoolEmailService";

// Headers are set even for input validation/authentication errors. Service calls
// perform the same live enrollment-staff check for all five endpoints, including
// cookie-only staff/Google administrators and the live OAuth owner administrator.
const privateProcedure = publicProcedure.use(({ ctx, next }) => {
  ctx.res.setHeader("Cache-Control", "private, no-store");
  return next();
});
const uuid = z
  .string()
  .uuid()
  .transform(value => value.toLowerCase());
export const schoolEmailRouter = router({
  status: privateProcedure.query(({ ctx }) => schoolEmailStatus(ctx)),
  list: privateProcedure
    .input(
      z
        .object({
          cursor: uuid.optional(),
          mailbox: z.enum(["all", "admissions", "contact"]).optional(),
        })
        .strict()
        .optional()
    )
    .query(({ ctx, input }) => listSchoolEmails(ctx, input)),
  get: privateProcedure
    .input(z.object({ id: uuid }).strict())
    .query(({ ctx, input }) => getSchoolEmail(ctx, input.id)),
  attachment: privateProcedure
    .input(z.object({ emailId: uuid, id: uuid }).strict())
    .mutation(({ ctx, input }) => schoolEmailAttachment(ctx, input)),
  reply: privateProcedure
    .input(
      z
        .object({
          emailId: uuid,
          requestId: uuid,
          body: z.string().trim().min(1).max(20_000),
          confirmRecipient: z.string().email(),
        })
        .strict()
    )
    .mutation(({ ctx, input }) => replySchoolEmail(ctx, input)),
});
