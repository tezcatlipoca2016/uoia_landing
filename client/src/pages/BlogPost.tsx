import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { Calendar, User, Tag, ArrowLeft, BookOpen, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { sanitizeRichTextHtml } from "@shared/htmlSafety";

const CATEGORY_COLORS: Record<string, string> = {
  news: "bg-blue-100 text-blue-700 border-blue-200",
  announcements: "bg-amber-100 text-amber-700 border-amber-200",
  athletics: "bg-orange-100 text-orange-700 border-orange-200",
  academics: "bg-teal-100 text-teal-700 border-teal-200",
  events: "bg-purple-100 text-purple-700 border-purple-200",
  alumni: "bg-green-100 text-green-700 border-green-200",
  solarpunk: "bg-emerald-100 text-emerald-700 border-emerald-200",
  polyglot: "bg-indigo-100 text-indigo-700 border-indigo-200",
  steam: "bg-red-100 text-red-700 border-red-200",
};

// Localize only the predefined category labels, never custom CMS content.
const SPANISH_CATEGORY_LABELS: Record<string, string> = {
  news: "Noticias",
  announcements: "Avisos",
  athletics: "Deportes",
  academics: "Vida académica",
  events: "Eventos",
  alumni: "Egresados",
  solarpunk: "Solarpunk",
  polyglot: "Políglota",
  steam: "S.T.E.A.M.",
};

export default function BlogPost() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const params = useParams<{ slug: string }>();
  const { data: post, isLoading, error } = trpc.cms.publicBlog.getPublishedBySlug.useQuery(
    { slug: params.slug ?? "" },
    { enabled: !!params.slug }
  );

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: post?.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <NavBar />
        <div className="max-w-3xl mx-auto px-6 pt-28 pb-16">
          <div className="animate-pulse space-y-4" role="status" aria-label={isSpanish ? "Cargando artículo..." : "Loading article..."}>
            <div className="h-6 bg-slate-200 rounded w-1/4" />
            <div className="h-10 bg-slate-200 rounded w-3/4" />
            <div className="h-64 bg-slate-200 rounded-2xl" />
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-4 bg-slate-200 rounded" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-slate-50">
        <NavBar />
        <div className="max-w-3xl mx-auto px-6 pt-28 pb-16 text-center">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-700 mb-2">{isSpanish ? "Artículo no encontrado" : "Post not found"}</h1>
          <p className="text-slate-500 mb-6">{isSpanish ? "Es posible que este artículo se haya eliminado o que el enlace sea incorrecto." : "This article may have been removed or the link is incorrect."}</p>
          <Link href="/blog">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              {isSpanish ? "Volver al blog" : "Back to Blog"}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />

      {/* Cover image */}
      {post.coverImage && (
        <div className="w-full h-72 md:h-96 overflow-hidden mt-16">
          <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className={`max-w-3xl mx-auto px-6 pb-16 ${post.coverImage ? "pt-8" : "pt-28"}`}>
        {/* Back link */}
        <Link href="/blog">
          <button className="flex items-center gap-1.5 text-slate-500 hover:text-teal-600 text-sm mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            {isSpanish ? "Volver al blog" : "Back to Blog"}
          </button>
        </Link>

        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Meta */}
          <div className="flex flex-wrap items-center gap-3 mb-4">
            {post.category && (
              <Badge variant="outline" className={`capitalize ${CATEGORY_COLORS[post.category] ?? ""}`}>
                {isSpanish ? (SPANISH_CATEGORY_LABELS[post.category] ?? post.category) : post.category}
              </Badge>
            )}
            {post.tags && post.tags.split(",").map((tag: string) => (
              <span key={tag.trim()} className="flex items-center gap-1 text-xs text-slate-400">
                <Tag className="w-3 h-3" />
                {tag.trim()}
              </span>
            ))}
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 leading-tight">
            {post.title}
          </h1>

          {/* Byline */}
          <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-200">
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <div className="w-7 h-7 rounded-full bg-teal-100 flex items-center justify-center">
                  <span className="text-xs font-bold text-teal-700">{post.authorName?.charAt(0)}</span>
                </div>
                {post.authorName}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString(isSpanish ? "es-MX" : "en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                }) : ""}
              </span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleShare} className="gap-1.5 text-slate-500">
              <Share2 className="w-4 h-4" />
              {isSpanish ? "Compartir" : "Share"}
            </Button>
          </div>

          {/* Content */}
          {post.excerpt && (
            <p className="text-lg text-slate-600 mb-6 font-medium leading-relaxed border-l-4 border-teal-400 pl-4 italic">
              {post.excerpt}
            </p>
          )}

          <div
            className="prose prose-slate max-w-none prose-headings:font-black prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl prose-a:text-teal-600 prose-a:no-underline hover:prose-a:underline prose-blockquote:border-teal-400 prose-blockquote:text-slate-600 prose-img:rounded-xl prose-img:shadow-md prose-code:bg-slate-100 prose-code:px-1.5 prose-code:rounded prose-code:text-sm"
            dangerouslySetInnerHTML={{ __html: sanitizeRichTextHtml(post.content ?? "") }}
          />
        </motion.article>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <Link href="/blog">
              <Button variant="outline" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                {isSpanish ? "Todos los artículos" : "All Posts"}
              </Button>
            </Link>
            <Link href="/apply">
              <Button className="bg-teal-600 hover:bg-teal-700 text-white">
                {isSpanish ? "Solicitar admisión a UOIA" : "Apply to UOIA"}
              </Button>
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
