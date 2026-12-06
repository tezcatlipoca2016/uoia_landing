import { ArrowUpRight, MessageCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { PARENT_STORIES, storyPath } from "@shared/parentStories";

export default function ParentStoryQuestions({ dark = false }: { dark?: boolean }) {
  const { language } = useLanguage();
  const es = language === "es";
  return <aside data-parent-story-questions className={`notranslate rounded-2xl border p-5 sm:p-6 ${dark ? "border-white/15 bg-white/5 text-white" : "border-teal-100 bg-white text-slate-950"}`} translate="no">
    <h2 className="flex items-center gap-2 text-lg font-black"><MessageCircle className={`h-5 w-5 ${dark ? "text-teal-300" : "text-teal-700"}`} />{es ? "¿Qué dicen las familias?" : "What do parents say?"}</h2>
    <p className={`mt-2 text-sm leading-6 ${dark ? "text-slate-300" : "text-slate-600"}`}>{es ? "Antes de hablar con Admisiones, escucha cómo viven la academia nuestras familias actuales." : "Before speaking with Admissions, hear how current families experience the academy."}</p>
    <div className="mt-4 grid gap-2 sm:grid-cols-2">
      {PARENT_STORIES.map(story => <a key={story.slug} href={storyPath(story.slug)} className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${dark ? "border-white/15 text-teal-200 hover:bg-white/10" : "border-teal-100 text-teal-800 hover:bg-teal-50"}`}>{story.question[language]}<ArrowUpRight className="h-4 w-4 shrink-0" /></a>)}
    </div>
  </aside>;
}
