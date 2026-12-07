import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Play, Quote } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { PARENT_STORIES, storyPath } from "@shared/parentStories";
import ParentStoryShare from "./ParentStoryShare";

function HomepageParentStories({ language }: { language: "en" | "es" }) {
  const es = language === "es";
  const [viewport, api] = useEmblaCarousel({ loop: true, align: "start", duration: 0 });
  const [selected, setSelected] = useState(0);
  const syncSelection = useCallback(() => {
    if (api) setSelected(api.selectedScrollSnap());
  }, [api]);
  useEffect(() => {
    if (!api) return;
    syncSelection();
    api.on("select", syncSelection).on("reInit", syncSelection);
    return () => { api.off("select", syncSelection).off("reInit", syncSelection); };
  }, [api, syncSelection]);
  const selectStory = (index: number) => api?.scrollTo(index, true);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowLeft") api?.scrollPrev(true);
    else if (event.key === "ArrowRight") api?.scrollNext(true);
    else if (event.key === "Home") selectStory(0);
    else if (event.key === "End") selectStory(PARENT_STORIES.length - 1);
    else return;
    event.preventDefault();
  };
  const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700";
  const control = `grid h-12 w-12 shrink-0 place-items-center rounded-full border border-emerald-900/20 bg-white text-emerald-950 transition-colors hover:bg-emerald-50 ${focus}`;
  const copy = es ? {
    eyebrow: "Las familias, en sus propias palabras",
    title: "Los datos cuentan una parte. Las familias cuentan su experiencia.",
    body: "Conoce a Mafer, Eduardo, Ale y Andrea. Cuatro familias comparten lo que han observado sobre el inglés, la confianza y la forma de aprender de sus hijos.",
    all: "Ver las cuatro entrevistas", interviews: "Entrevistas con familias de Universal One", previous: "Ver familia anterior", next: "Ver siguiente familia", choose: "Elige una historia de familia", watch: "Ver entrevista completa", original: "Entrevista original en español", translation: "Traducción al inglés de la entrevista en español", note: "Experiencias personales, no garantías de resultados.", swipe: "Desliza o usa las flechas para conocer las cuatro historias.", story: "Historia",
  } : {
    eyebrow: "Families, in their own words",
    title: "The data tells one part. Families tell you how it feels.",
    body: "Meet Mafer, Eduardo, Ale, and Andrea. Four families share what they have noticed about their children’s English, confidence, and way of learning.",
    all: "Explore all four interviews", interviews: "Universal One family interviews", previous: "View previous family", next: "View next family", choose: "Choose a family story", watch: "Watch the full interview", original: "Original interview in Spanish", translation: "English translation of the Spanish interview", note: "Personal experiences, not guarantees of results.", swipe: "Swipe or use the arrows to explore all four stories.", story: "Story",
  };
  return <section id="parent-stories" lang={language} translate="no" aria-labelledby="featured-proof-title" className="notranslate scroll-mt-24 border-b border-emerald-900/10 bg-[#f8f5ee] py-12 text-emerald-950 sm:py-16">
    <div className="container">
      <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="flex items-center gap-2 text-xs font-bold uppercase leading-6 tracking-[.12em] text-emerald-800"><Quote className="h-4 w-4 shrink-0" aria-hidden="true" />{copy.eyebrow}</p>
          <h2 id="featured-proof-title" className="mt-3 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{copy.title}</h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-emerald-950/80">{copy.body}</p>
        </div>
        <a href="/parent-stories" className={`inline-flex min-h-12 shrink-0 items-center gap-2 self-start rounded-xl border border-emerald-900/20 bg-white px-4 py-3 text-sm font-bold text-emerald-900 hover:bg-emerald-50 ${focus}`}>{copy.all}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></a>
      </div>
      <div ref={viewport} data-family-carousel tabIndex={0} onKeyDown={onKeyDown} role="region" aria-roledescription={es ? "carrusel" : "carousel"} aria-label={copy.interviews} aria-describedby="family-story-help" className={`overflow-hidden rounded-3xl border border-emerald-900/15 bg-white shadow-sm ${focus}`}>
        <div className="flex touch-pan-y">
          {PARENT_STORIES.map((story, index) => <article key={story.slug} data-parent-story={story.slug} aria-hidden={index !== selected} inert={index !== selected} role="group" aria-roledescription={es ? "diapositiva" : "slide"} aria-label={`${copy.story} ${index + 1} / ${PARENT_STORIES.length}: ${story.parent}`} className="min-w-0 flex-[0_0_100%]">
            <div className="grid h-full min-w-0 md:grid-cols-[minmax(0,.78fr)_minmax(0,1.22fr)]">
              <a href={storyPath(story.slug)} aria-label={`${copy.watch}: ${story.parent}`} className="group relative block h-[21rem] min-w-0 bg-[#e4eadc] focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-emerald-600 sm:h-[25rem] md:h-full md:min-h-[26rem]">
                <img src={story.poster} width={story.posterWidth} height={story.posterHeight} alt={story.posterAlt[language]} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain" />
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-emerald-950 shadow-sm"><Play className="h-4 w-4 fill-current" aria-hidden="true" />{story.durationLabel}<span className="sr-only"> · {copy.original}</span></span>
              </a>
              <div className="flex min-w-0 flex-col items-start justify-center p-5 sm:p-8 lg:p-10">
                <p className="text-xs font-bold uppercase leading-6 tracking-[.12em] text-emerald-800">{story.topic[language]}</p>
                <h3 className="mt-3 text-2xl font-black leading-tight tracking-tight sm:text-3xl">{story.title[language]}</h3>
                <figure className="mt-5">
                  <blockquote lang={es ? "es" : "en"} className="text-xl font-semibold leading-relaxed text-emerald-950 sm:text-2xl">“{es ? story.quoteEs : story.quoteEn}”</blockquote>
                  <figcaption className="mt-5 border-l-2 border-emerald-700 pl-4"><p className="text-base font-bold">{story.parent}</p><p className="mt-1 text-sm leading-6 text-emerald-950/75">{story.role[language]}</p></figcaption>
                </figure>
                <p className="mt-5 text-sm leading-6 text-emerald-950/75">{story.summary[language]}</p>
                <a href={storyPath(story.slug)} className={`mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-emerald-900 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-950 ${focus}`}>{copy.watch}<ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" /></a>
                <p className="mt-4 text-xs leading-6 text-emerald-950/70">{es ? copy.original : copy.translation} · {copy.note}</p>
              </div>
            </div>
          </article>)}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <p id="family-story-help" className="max-w-md text-xs leading-6 text-emerald-950/75">{copy.swipe}</p>
        <div className="flex shrink-0 items-center gap-2"><button type="button" className={control} onClick={() => api?.scrollPrev(true)} aria-label={copy.previous}><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button><button type="button" className={control} onClick={() => api?.scrollNext(true)} aria-label={copy.next}><ChevronRight className="h-5 w-5" aria-hidden="true" /></button></div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label={copy.choose}>
        {PARENT_STORIES.map((story, index) => <button key={story.slug} type="button" data-family-select={story.slug} onClick={() => selectStory(index)} aria-label={`${copy.story} ${index + 1}: ${story.parent}`} aria-current={index === selected ? "true" : undefined} className={`flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition-colors ${focus} ${index === selected ? "border-emerald-900 bg-emerald-900 text-white" : "border-emerald-900/15 bg-white text-emerald-900 hover:bg-emerald-50"}`}><span aria-hidden="true" className={index === selected ? "text-emerald-200" : "text-emerald-700"}>0{index + 1}</span>{story.parent}</button>)}
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{copy.story} {selected + 1} / {PARENT_STORIES.length}: {PARENT_STORIES[selected].parent}</p>
    </div>
  </section>;
}

export default function ParentStoriesFeature({ asPage = false, homepage = false }: { asPage?: boolean; homepage?: boolean }) {
  const { language } = useLanguage();
  const es = language === "es";
  const Heading = asPage ? "h1" : "h2";
  if (homepage) return <HomepageParentStories language={language} />;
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
