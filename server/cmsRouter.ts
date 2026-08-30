import { eq, desc, and } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { blogPosts, mediaAssets, pageContent, staff, siteSettings } from "../drizzle/schema";
import { nanoid } from "nanoid";
import { storagePut } from "./storage";
import { jwtVerify } from "jose";

const STAFF_COOKIE = "staff_session";
const STAFF_JWT_ALG = "HS256";

function getStaffSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET not set");
  return new TextEncoder().encode(`${secret}_staff`);
}

/** CMS media assets are an admin-only staff responsibility. */
export async function verifyMediaLibraryStaffSession(req: { headers: { cookie?: string } }) {
  const cookieHeader = req.headers.cookie || "";
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
  if (!match) throw new TRPCError({ code: "UNAUTHORIZED", message: "Staff login required" });

  const { payload } = await jwtVerify(match[1], getStaffSecret(), { algorithms: [STAFF_JWT_ALG] }).catch(() => {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Staff session is invalid or expired" });
  });

  if (payload.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "CMS media library access requires an admin staff account" });
  }

  return {
    staffId: Number(payload.staffId),
    role: String(payload.role),
    name: String(payload.name ?? "CMS staff"),
  };
}

// Helper: admin or content role check
const requireAdminOrContent = (role: string) => {
  if (!["admin", "staff", "admissions", "content"].includes(role)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Insufficient permissions" });
  }
};

const requireAdmin = (role: string) => {
  if (role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
};

// ── Blog Router ──────────────────────────────────────────────────────────────
const blogRouter = router({
  list: protectedProcedure
    .input(z.object({ status: z.enum(["draft", "published", "archived", "all"]).optional() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const rows = await db
        .select()
        .from(blogPosts)
        .orderBy(desc(blogPosts.updatedAt));
      if (input.status && input.status !== "all") {
        return rows.filter((r) => r.status === input.status);
      }
      return rows;
    }),

  getBySlug: protectedProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [post] = await db.select().from(blogPosts).where(eq(blogPosts.slug, input.slug)).limit(1);
      if (!post) throw new TRPCError({ code: "NOT_FOUND" });
      return post;
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, input.id)).limit(1);
      if (!post) throw new TRPCError({ code: "NOT_FOUND" });
      return post;
    }),

  create: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      excerpt: z.string().optional(),
      content: z.string(),
      coverImage: z.string().optional(),
      category: z.string().optional(),
      tags: z.string().optional(),
      status: z.enum(["draft", "published", "archived"]).default("draft"),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdminOrContent(ctx.user?.role ?? "");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Generate unique slug from title
      const baseSlug = input.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const slug = `${baseSlug}-${nanoid(6)}`;

      await db.insert(blogPosts).values({
        slug,
        title: input.title,
        excerpt: input.excerpt ?? null,
        content: input.content,
        coverImage: input.coverImage ?? null,
        category: input.category ?? "news",
        tags: input.tags ?? null,
        status: input.status,
        authorId: ctx.user?.id ?? null,
        authorName: ctx.user?.name ?? "Admin",
        publishedAt: input.status === "published" ? new Date() : null,
      });

      const [created] = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.slug, slug))
        .limit(1);
      return created;
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).optional(),
      excerpt: z.string().optional(),
      content: z.string().optional(),
      coverImage: z.string().optional(),
      category: z.string().optional(),
      tags: z.string().optional(),
      status: z.enum(["draft", "published", "archived"]).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdminOrContent(ctx.user?.role ?? "");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const updateData: Record<string, unknown> = {};
      if (input.title !== undefined) updateData.title = input.title;
      if (input.excerpt !== undefined) updateData.excerpt = input.excerpt;
      if (input.content !== undefined) updateData.content = input.content;
      if (input.coverImage !== undefined) updateData.coverImage = input.coverImage;
      if (input.category !== undefined) updateData.category = input.category;
      if (input.tags !== undefined) updateData.tags = input.tags;
      if (input.status !== undefined) {
        updateData.status = input.status;
        if (input.status === "published") updateData.publishedAt = new Date();
      }

      await db.update(blogPosts).set(updateData).where(eq(blogPosts.id, input.id));
      const [updated] = await db.select().from(blogPosts).where(eq(blogPosts.id, input.id)).limit(1);
      return updated;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user?.role ?? "");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.delete(blogPosts).where(eq(blogPosts.id, input.id));
      return { success: true };
    }),
});

// ── Page Content Router ───────────────────────────────────────────────────────
const pageContentRouter = router({
  getPage: protectedProcedure
    .input(z.object({ page: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      return db.select().from(pageContent).where(eq(pageContent.page, input.page));
    }),

  upsert: protectedProcedure
    .input(z.object({
      page: z.string(),
      section: z.string(),
      key: z.string(),
      value: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdminOrContent(ctx.user?.role ?? "");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const existing = await db
        .select()
        .from(pageContent)
        .where(
          and(
            eq(pageContent.page, input.page),
            eq(pageContent.section, input.section),
            eq(pageContent.key, input.key)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        await db
          .update(pageContent)
          .set({ value: input.value, updatedBy: ctx.user?.name ?? "Admin" })
          .where(eq(pageContent.id, existing[0].id));
      } else {
        await db.insert(pageContent).values({
          page: input.page,
          section: input.section,
          key: input.key,
          value: input.value,
          updatedBy: ctx.user?.name ?? "Admin",
        });
      }
      return { success: true };
    }),
});

// ── Staff Router ──────────────────────────────────────────────────────────────
const staffRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    requireAdmin(ctx.user?.role ?? "");
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    return db.select().from(staff).orderBy(desc(staff.createdAt));
  }),

  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      email: z.string().email(),
      role: z.enum(["admin", "staff", "admissions", "content"]).default("staff"),
      department: z.string().optional(),
      campus: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user?.role ?? "");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db.insert(staff).values({
        name: input.name,
        email: input.email,
        role: input.role,
        department: input.department ?? null,
        campus: input.campus ?? null,
        notes: input.notes ?? null,
        active: true,
      });
      return { success: true };
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      role: z.enum(["admin", "staff", "admissions", "content"]).optional(),
      department: z.string().optional(),
      campus: z.string().optional(),
      active: z.boolean().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user?.role ?? "");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const updateData: Record<string, unknown> = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.role !== undefined) updateData.role = input.role;
      if (input.department !== undefined) updateData.department = input.department;
      if (input.campus !== undefined) updateData.campus = input.campus;
      if (input.active !== undefined) updateData.active = input.active;
      if (input.notes !== undefined) updateData.notes = input.notes;

      await db.update(staff).set(updateData).where(eq(staff.id, input.id));
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user?.role ?? "");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.delete(staff).where(eq(staff.id, input.id));
      return { success: true };
    }),
});

// ── Site Settings Router ──────────────────────────────────────────────────────
const siteSettingsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    requireAdmin(ctx.user?.role ?? "");
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    return db.select().from(siteSettings).orderBy(siteSettings.group);
  }),

  upsert: protectedProcedure
    .input(z.object({
      key: z.string(),
      value: z.string(),
      label: z.string().optional(),
      group: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user?.role ?? "");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const existing = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, input.key))
        .limit(1);

      if (existing.length > 0) {
        await db
          .update(siteSettings)
          .set({ value: input.value, updatedBy: ctx.user?.name ?? "Admin" })
          .where(eq(siteSettings.key, input.key));
      } else {
        await db.insert(siteSettings).values({
          key: input.key,
          value: input.value,
          label: input.label ?? input.key,
          group: input.group ?? "general",
          updatedBy: ctx.user?.name ?? "Admin",
        });
      }
      return { success: true };
    }),

  upsertMany: protectedProcedure
    .input(z.array(z.object({
      key: z.string(),
      value: z.string(),
      label: z.string().optional(),
      group: z.string().optional(),
    })))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user?.role ?? "");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      for (const item of input) {
        const existing = await db
          .select()
          .from(siteSettings)
          .where(eq(siteSettings.key, item.key))
          .limit(1);

        if (existing.length > 0) {
          await db
            .update(siteSettings)
            .set({ value: item.value, updatedBy: ctx.user?.name ?? "Admin" })
            .where(eq(siteSettings.key, item.key));
        } else {
          await db.insert(siteSettings).values({
            key: item.key,
            value: item.value,
            label: item.label ?? item.key,
            group: item.group ?? "general",
            updatedBy: ctx.user?.name ?? "Admin",
          });
        }
      }
      return { success: true };
    }),
});

// ── Public Blog Router (no auth required) ────────────────────────────────────

const publicBlogRouter = router({
  listPublished: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.status, "published"))
      .orderBy(desc(blogPosts.publishedAt));
  }),

  getPublishedBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [post] = await db
        .select()
        .from(blogPosts)
        .where(and(eq(blogPosts.slug, input.slug), eq(blogPosts.status, "published")))
        .limit(1);
      if (!post) throw new TRPCError({ code: "NOT_FOUND" });
      return post;
    }),
});

// ── Media Upload Router ──────────────────────────────────────────────────────
const mediaRouter = router({
  list: publicProcedure.query(async ({ ctx }) => {
    await verifyMediaLibraryStaffSession(ctx.req);
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    return db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt));
  }),

  uploadImage: publicProcedure
    .input(z.object({
      filename: z.string(),
      mimeType: z.string(),
      dataBase64: z.string(), // base64-encoded file content
      altText: z.string().max(500).optional(),
      caption: z.string().max(5000).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const staffSession = await verifyMediaLibraryStaffSession(ctx.req);
      if (!input.mimeType.startsWith("image/")) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Only image files are supported" });
      }
      const buffer = Buffer.from(input.dataBase64, "base64");
      if (buffer.length > 10 * 1024 * 1024) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Image too large (max 10MB)" });
      }
      const ext = input.filename.split(".").pop()?.toLowerCase() || "jpg";
      const key = `cms-images/${nanoid(12)}.${ext}`;
      const { url } = await storagePut(key, buffer, input.mimeType);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db.insert(mediaAssets).values({
        url,
        storageKey: key,
        filename: input.filename,
        mimeType: input.mimeType,
        altText: input.altText?.trim() || null,
        caption: input.caption?.trim() || null,
        uploadedBy: staffSession.name,
      });

      const [asset] = await db.select().from(mediaAssets).where(eq(mediaAssets.storageKey, key)).limit(1);
      return asset ?? { url, storageKey: key, filename: input.filename, mimeType: input.mimeType };
    }),

  remove: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await verifyMediaLibraryStaffSession(ctx.req);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.delete(mediaAssets).where(eq(mediaAssets.id, input.id));
      return { success: true };
    }),
});

export const cmsRouter = router({
  blog: blogRouter,
  publicBlog: publicBlogRouter,
  pageContent: pageContentRouter,
  staff: staffRouter,
  settings: siteSettingsRouter,
  media: mediaRouter,
});
