import { useEffect, useRef, useState } from "react";
import { useRoute, useSearch } from "wouter";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import ParentStoriesFeature from "@/components/ParentStoriesFeature";
import ParentStoryShare from "@/components/ParentStoryShare";
import { useLanguage } from "@/contexts/LanguageContext";
import { PARENT_STORIES, findParentStory, normalizeStoryStart, storyPath } from "@shared/parentStories";

export default function ParentStories() {
  const [, params] = useRoute("/parent-stories/:slug");
  const story = params?.slug ? findParentStory(params.slug) : undefined;
  const { language } = useLanguage();
  const es = language === "es";
  const search = useSearch();
  const initialStart = normalizeStoryStart(Number(new URLSearchParams(search).get("t") ?? 0), story?.duration ?? 0);
  const [activeStart, setActiveStart] = useState(initialStart);
  const [playError, setPlayError] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const pendingSeek = useRef(initialStart);
  useEffect(() => {
    pendingSeek.current = initialStart;
    setActiveStart(initialStart);
    setPlayError(false);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [story?.slug, initialStart]);
  useEffect(() => {
    const previous = document.title;
    document.title = story ? `${story.title[language]} | Universal One` : (es ? "Historias de familias | Universal One" : "Parent stories | Universal One");
    return () => { document.title = previous; };
  }, [story?.slug, language, es]);
  const jump = (seconds: number) => {
    if (!story || !video.current) return;
    const start = normalizeStoryStart(seconds, story.duration);
    pendingSeek.current = start;
    setActiveStart(start);
    if (video.current.readyState >= 1) video.current.currentTime = start;
    setPlayError(false);
    void video.current.play().catch(() => setPlayError(true));
  };
  return <div className="notranslate min-h-screen bg-[#f8f5ee] text-slate-950" translate="no">
    <NavBar />
    <main>
      {params?.slug && !story ? <section className="container pb-20 pt-36"><h1 className="text-3xl font-black">{es ? "No encontramos esta historia" : "We could not find this story"}</h1><a href="/parent-stories" className="mt-5 inline-flex text-teal-800 underline">{es ? "Ver todas las entrevistas" : "View all interviews"}</a></section> : !story ? <ParentStoriesFeature asPage /> : <article data-parent-story-detail={story.slug} className="container pb-20 pt-28 lg:pt-32">
        <a href="/parent-stories" className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-teal-800 hover:underline"><ArrowLeft className="h-4 w-4" />{es ? "Todas las historias de familias" : "All parent stories"}</a>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:gap-14">
          <div className="mx-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-[#102b48] shadow-xl">
            <video key={story.slug} ref={video} data-parent-story-video controls playsInline preload="none" poster={story.poster} src={story.video} aria-label={`${story.parent} — ${story.title[language]}`} onLoadedMetadata={() => { if (video.current) video.current.currentTime = normalizeStoryStart(pendingSeek.current, story.duration); }} onError={() => setPlayError(true)} className="aspect-[9/16] h-auto w-full object-contain" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[.16em] text-teal-800">{story.topic[language]}</p>
            <h1 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">{story.title[language]}</h1>
            <p className="mt-4 text-sm font-bold text-slate-500">{story.parent} · {story.role[language]} · {story.durationLabel}</p>
            <p className="mt-5 text-lg leading-8 text-slate-700">{story.summary[language]}</p>
            <figure className="mt-7 border-l-4 border-teal-600 pl-5">
              <blockquote lang="es" className="text-xl font-bold leading-8 text-slate-900">“{story.quoteEs}”</blockquote>
              {!es && <p className="mt-3 text-base leading-7 text-slate-600">{story.quoteEn}<span className="mt-1 block text-xs font-semibold">English translation of the Spanish excerpt.</span></p>}
              <figcaption className="mt-3 text-xs font-semibold text-teal-800">{es ? "Fragmento de la entrevista original" : "Excerpt from the original interview"} · {story.quoteTime}</figcaption>
            </figure>
            <div className="mt-7 rounded-2xl border border-teal-100 bg-white p-5">
              <h2 className="text-lg font-black">{es ? "Ve directamente a tu pregunta" : "Jump to your question"}</h2>
              <p className="mt-2 text-xs leading-5 text-slate-500">{es ? "El video completo sigue disponible. Estos momentos te ayudan a encontrar una respuesta." : "The complete interview stays available. These moments help you find an answer."}</p>
              <div className="mt-4 space-y-2">{story.chapters.map(chapter => <button key={chapter.start} type="button" onClick={() => jump(chapter.start)} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-3 py-3 text-left text-sm font-bold text-slate-800 hover:border-teal-600 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"><Play className="h-4 w-4 shrink-0 text-teal-700" /><span className="font-mono text-xs text-teal-800">{chapter.time}</span><span>{chapter.label[language]}</span></button>)}</div>
            </div>
            <div className="mt-7"><h2 className="mb-3 text-sm font-black">{es ? "Comparte esta historia con otra familia" : "Share this story with another family"}</h2><ParentStoryShare slug={story.slug} title={story.title[language]} /></div>
            {activeStart > 0 && <div className="mt-5"><p className="mb-2 text-xs font-semibold text-slate-600">{es ? "También puedes compartir el momento seleccionado:" : "You can also share the selected moment:"}</p><ParentStoryShare slug={story.slug} title={story.title[language]} start={activeStart} /></div>}
            {playError && <p role="status" className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{es ? "Si el video tarda en cargar, abre la grabación directamente." : "If the video is slow to load, open the recording directly."} <a href={story.video} target="_blank" rel="noopener noreferrer" className="font-bold underline">{es ? "Abrir video" : "Open video"}</a></p>}
            <div className="mt-8 flex flex-wrap gap-3"><a href="/schedule-visit" className="inline-flex items-center gap-2 rounded-xl bg-teal-800 px-5 py-3 text-sm font-black text-white hover:bg-teal-900">{es ? "Conoce la academia: agenda una visita" : "Experience the academy: book a visit"}<ArrowRight className="h-4 w-4" /></a><a href="/contact" className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:border-teal-700">{es ? "Haz tu pregunta a Admisiones" : "Ask Admissions your question"}</a></div>
            <p className="mt-6 text-xs leading-6 text-slate-500">{es ? "Grabación original en español con subtítulos integrados. Las opiniones reflejan la experiencia de cada familia, no garantizan resultados académicos ni de idiomas. Consulta directamente con Admisiones cualquier requisito de inscripción, documentación o reconocimiento de estudios." : "Original Spanish recording with on-screen captions. These opinions reflect each family’s experience, not guarantees of academic or language outcomes. Ask Admissions directly about enrollment, documentation, or study-recognition requirements."}</p>
          </div>
        </div>
        <section className="mt-14 border-t border-slate-200 pt-8"><h2 className="mb-5 text-xl font-black">{es ? "Otras experiencias de familias" : "More family experiences"}</h2><div className="grid gap-3 md:grid-cols-3">{PARENT_STORIES.filter(item => item.slug !== story.slug).map(item => <a key={item.slug} href={storyPath(item.slug)} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm font-bold text-teal-800 hover:border-teal-600">{item.title[language]}<ArrowRight className="h-4 w-4 shrink-0" /></a>)}</div></section>
      </article>}
    </main>
    <Footer />
  </div>;
}
