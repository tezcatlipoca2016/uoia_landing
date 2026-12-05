import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Calendar, User, Tag, ArrowRight, BookOpen, Newspaper } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useState } from "react";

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

// Translate only known UI categories; custom CMS categories remain verbatim.
const SPANISH_CATEGORY_LABELS: Record<string, string> = {
  news: "Noticias",
  announcements: "Anuncios",
  athletics: "Deportes",
  academics: "Vida académica",
  events: "Eventos",
  alumni: "Egresados",
  solarpunk: "Solarpunk",
  polyglot: "Políglota",
  steam: "STEAM",
};

export default function Blog() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const categoryLabel = (category: string | null | undefined) =>
    category && isSpanish
      ? SPANISH_CATEGORY_LABELS[category] ?? category
      : category;
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { data: posts, isLoading, error } = trpc.cms.publicBlog.listPublished.useQuery();

  const categories = Array.from(new Set((posts ?? []).map(p => p.category ?? "news").filter(Boolean)));

  const filtered = selectedCategory
    ? (posts ?? []).filter(p => p.category === selectedCategory)
    : (posts ?? []);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-900 via-teal-900 to-emerald-900 pt-24 lg:pt-32 pb-16 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-teal-400 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-48 h-48 bg-emerald-400 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-teal-500/20 border border-teal-400/30 rounded-full px-4 py-1.5 mb-6"
          >
            <Newspaper className="w-4 h-4 text-teal-300" />
            <span className="text-teal-200 text-sm font-medium">{isSpanish ? "Noticias y novedades de UOIA" : "UOIA News & Updates"}</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-black text-white mb-4"
          >
            {isSpanish ? "Blog de la academia" : "Academy Blog"}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-300 text-lg max-w-2xl mx-auto"
          >
            {isSpanish
              ? "Historias, anuncios y perspectivas de Universal One International Academy — la institución líder de Mérida en STEAM, formación políglota y desarrollo deportivo."
              : "Stories, announcements, and insights from Universal One International Academy — Mérida's premier STEAM, Polyglot, and Athletic institution."}
          </motion.p>
        </div>
      </section>

      {/* Category Filter */}
      {categories.length > 0 && (
        <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-6 py-3 flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                !selectedCategory
                  ? "bg-teal-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {isSpanish ? "Todas las publicaciones" : "All Posts"}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap capitalize transition-all ${
                  selectedCategory === cat
                    ? "bg-teal-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {categoryLabel(cat)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-6 py-12">
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-slate-200 animate-pulse">
                <div className="h-48 bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-5 bg-slate-200 rounded w-full" />
                  <div className="h-4 bg-slate-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-24">
            <BookOpen className="w-12 h-12 text-red-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-700 mb-2">{isSpanish ? "No se pudieron cargar las publicaciones" : "Could not load posts"}</h2>
            <p className="text-slate-500 mb-4">{isSpanish ? "Ocurrió un problema al cargar las publicaciones del blog. Inténtalo de nuevo." : "There was a problem fetching the blog posts. Please try again."}</p>
            <Button variant="outline" onClick={() => window.location.reload()}>{isSpanish ? "Reintentar" : "Retry"}</Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-700 mb-2">{isSpanish ? "Aún no hay publicaciones" : "No posts yet"}</h2>
            <p className="text-slate-500">
              {selectedCategory
                ? isSpanish
                  ? `Aún no hay publicaciones en la categoría "${categoryLabel(selectedCategory)}".`
                  : `No posts in the "${selectedCategory}" category yet.`
                : isSpanish
                  ? "¡Vuelve pronto para conocer las noticias y novedades de UOIA!"
                  : "Check back soon for news and updates from UOIA!"}
            </p>
            {selectedCategory && (
              <Button
                variant="outline"
                onClick={() => setSelectedCategory(null)}
                className="mt-4"
              >
                {isSpanish ? "Ver todas las publicaciones" : "View all posts"}
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Featured post */}
            {featured && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10"
              >
                <Link href={`/blog/${featured.slug}`}>
                  <div className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-xl transition-all duration-300 cursor-pointer md:flex">
                    {featured.coverImage ? (
                      <div className="md:w-1/2 h-56 md:h-auto overflow-hidden">
                        <img
                          src={featured.coverImage}
                          alt={featured.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="md:w-1/2 h-56 md:h-auto bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center">
                        <BookOpen className="w-16 h-16 text-white/40" />
                      </div>
                    )}
                    <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs font-semibold text-teal-600 uppercase tracking-wide">{isSpanish ? "Destacado" : "Featured"}</span>
                        <span className="text-slate-300">·</span>
                        <Badge variant="outline" className={`text-xs capitalize ${CATEGORY_COLORS[featured.category ?? "news"] ?? ""}`}>
                          {categoryLabel(featured.category)}
                        </Badge>
                      </div>
                      <h2 className="text-2xl font-black text-slate-900 mb-3 group-hover:text-teal-700 transition-colors">
                        {featured.title}
                      </h2>
                      {featured.excerpt && (
                        <p className="text-slate-500 text-sm mb-4 line-clamp-3">{featured.excerpt}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-slate-400 mb-4">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          {featured.authorName}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {featured.publishedAt ? new Date(featured.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-teal-600 text-sm font-semibold group-hover:gap-2 transition-all">
                        {isSpanish ? "Leer artículo" : "Read article"} <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )}

            {/* Post grid */}
            {rest.length > 0 && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map((post, i) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link href={`/blog/${post.slug}`}>
                      <div className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-lg transition-all duration-300 cursor-pointer h-full flex flex-col">
                        {post.coverImage ? (
                          <div className="h-44 overflow-hidden">
                            <img
                              src={post.coverImage}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        ) : (
                          <div className="h-44 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                            <BookOpen className="w-10 h-10 text-slate-300" />
                          </div>
                        )}
                        <div className="p-5 flex flex-col flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className={`text-xs capitalize ${CATEGORY_COLORS[post.category ?? "news"] ?? ""}`}>
                              {categoryLabel(post.category)}
                            </Badge>
                          </div>
                          <h3 className="text-base font-bold text-slate-900 mb-2 group-hover:text-teal-700 transition-colors line-clamp-2 flex-1">
                            {post.title}
                          </h3>
                          {post.excerpt && (
                            <p className="text-slate-500 text-xs mb-3 line-clamp-2">{post.excerpt}</p>
                          )}
                          <div className="flex items-center justify-between text-xs text-slate-400 mt-auto pt-3 border-t border-slate-100">
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {post.authorName}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer CTA */}
      <section className="bg-gradient-to-r from-teal-600 to-emerald-600 py-12 mt-8">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-black text-white mb-3">{isSpanish ? "¿Listo para formar parte de UOIA?" : "Ready to Join UOIA?"}</h2>
          <p className="text-teal-100 mb-6">{isSpanish ? "Solicita tu admisión y comienza tu camino en Universal One International Academy." : "Apply for enrollment and begin your journey at Universal One International Academy."}</p>
          <Link href="/apply">
            <Button className="bg-white text-teal-700 hover:bg-teal-50 font-bold px-8">
              {isSpanish ? "Solicitar admisión" : "Apply Now"} <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}
