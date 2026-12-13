import { and, desc, eq } from "drizzle-orm";
import { blogPosts } from "../drizzle/schema";
import { absoluteBlogUrl, blogPostPath, type BlogSeoPost } from "../shared/blogSeo";
import { getDb } from "./db";

const publishedColumns = {
  slug: blogPosts.slug,
  title: blogPosts.title,
  excerpt: blogPosts.excerpt,
  content: blogPosts.content,
  coverImage: blogPosts.coverImage,
  category: blogPosts.category,
  tags: blogPosts.tags,
  authorName: blogPosts.authorName,
  publishedAt: blogPosts.publishedAt,
  updatedAt: blogPosts.updatedAt,
};

function warn(error: unknown): void {
  console.warn("[Blog SEO] Published article lookup unavailable:", error);
}

/** Only live published rows may enter the public index or sitemap. */
export async function findPublishedBlogPost(slug: string): Promise<BlogSeoPost | undefined> {
  if (!slug) return undefined;
  try {
    const db = await getDb();
    if (!db) return undefined;
    const rows = await db.select(publishedColumns).from(blogPosts)
      .where(and(eq(blogPosts.slug, slug), eq(blogPosts.status, "published")))
      .limit(1);
    return rows[0];
  } catch (error) {
    warn(error);
    return undefined;
  }
}

export async function listPublishedBlogPosts(limit = 50): Promise<BlogSeoPost[]> {
  try {
    const db = await getDb();
    if (!db) return [];
    return await db.select(publishedColumns).from(blogPosts)
      .where(eq(blogPosts.status, "published"))
      .orderBy(desc(blogPosts.publishedAt))
      .limit(limit);
  } catch (error) {
    warn(error);
    return [];
  }
}

export type BlogSitemapEntry = {
  path: string;
  lastmod: string;
  image?: string;
  imageTitle?: string;
};

const sitemapDate = (post: BlogSeoPost): string => {
  const value = post.updatedAt ?? post.publishedAt;
  const date = value ? new Date(value) : undefined;
  return date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
};

export async function publishedBlogSitemapEntries(): Promise<BlogSitemapEntry[]> {
  const posts = await listPublishedBlogPosts();
  return posts.map(post => ({
    path: blogPostPath(post.slug),
    lastmod: sitemapDate(post),
    image: post.coverImage ? absoluteBlogUrl(post.coverImage) : undefined,
    imageTitle: post.title,
  }));
}
