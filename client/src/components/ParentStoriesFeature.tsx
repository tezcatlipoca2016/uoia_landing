import { ArrowRight, ArrowUpRight, Play, Quote } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { PARENT_STORIES, storyPath } from "@shared/parentStories";
import ParentStoryShare from "./ParentStoryShare";

export default function ParentStoriesFeature({ asPage = false }: { asPage?: boolean }) {
  const { language } = useLanguage();
  const es = language === "es";
  const Heading = asPage ? "h1" : "h2";
  return <section id="parent-stories" className={`notranslate scroll-mt-24 overflow-hidden bg-[#f8f5ee] text-slate-950 ${asPage ? "pb-20 pt-32" : "py-16 lg:py-24"}`} translate="no">
    <div className="container">
      <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[.18em] text-teal-800"><Quote className="h-4 w-4" />{es ? "Familias actuales de Universal One" : "Current Universal One families"}</p>
          <Heading className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">{es ? "Escucha a quienes ya eligieron este camino." : "Hear from the parents who chose this path."}</Heading>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">{es ? "Cuatro entrevistas reales sobre el aprendizaje, el inglés y la vida en nuestra academia. Elige la historia que responda a tus preguntas y compártela con tu familia." : "Four real interviews about learning, English, and life at our academy. Choose the story that speaks to your questions and share it with your family."}</p>
          <p className="mt-3 text-xs font-semibold text-slate-500">{es ? "Videos originales en español. Experiencias personales, no garantías de resultados." : "Original interviews in Spanish. Personal experiences, not guarantees of results."}</p>
        </div>
        {asPage ? <ParentStoryShare title={es ? "Historias de familias — Universal One" : "Parent stories — Universal One"} /> : <a href="/parent-stories" className="inline-flex items-center gap-2 self-start rounded-xl bg-teal-800 px-5 py-3 text-sm font-black text-white shadow-sm transition-colors hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2">{es ? "Ver todas las historias" : "Explore all parent stories"}<ArrowRight className="h-4 w-4" /></a>}
      </div>
      <div role="list" aria-label={es ? "Entrevistas con familias" : "Family interviews"} className="grid snap-x snap-mandatory grid-flow-col auto-cols-[86%] gap-5 overflow-x-auto overscroll-x-contain pb-5 md:grid-flow-row md:grid-cols-2 xl:grid-cols-4">
        {PARENT_STORIES.map(story => <article key={story.slug} role="listitem" data-parent-story={story.slug} className="flex h-full min-w-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <a href={storyPath(story.slug)} className="group relative block aspect-[9/16] bg-[#102b48] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-teal-400" aria-label={`${es ? "Ver entrevista:" : "Watch interview:"} ${story.title[language]}`}>
            <img src={story.poster} width={story.posterWidth} height={story.posterHeight} alt={story.posterAlt[language]} loading="lazy" className="h-full w-full object-contain" />
            <span className="absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-black text-slate-900 shadow-lg"><Play className="h-3 w-3 fill-current" />{story.durationLabel}</span>
          </a>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-[10px] font-black uppercase tracking-[.13em] text-teal-800">{story.topic[language]}</p>
            <h3 className="mt-3 text-xl font-black leading-tight"><a href={storyPath(story.slug)} className="hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">{story.title[language]}</a></h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">{story.summary[language]}</p>
            <a href={storyPath(story.slug)} className="mb-4 mt-5 inline-flex items-center gap-2 text-sm font-black text-teal-800 hover:underline">{es ? "Ver entrevista completa" : "Watch the full interview"}<ArrowUpRight className="h-4 w-4" /></a>
            <div className="mt-auto border-t border-slate-100 pt-4"><ParentStoryShare slug={story.slug} title={story.title[language]} /></div>
          </div>
        </article>)}
      </div>
      <p className="mt-3 text-xs text-slate-500 md:hidden">{es ? "Desliza para conocer las cuatro historias." : "Swipe to explore all four stories."}</p>
    </div>
  </section>;
}
