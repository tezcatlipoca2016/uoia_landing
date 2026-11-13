import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, ExternalLink, HeartHandshake, MapPin, ShieldCheck } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { skateboardMedia, skateboardVideoId, skateboardVideos, niikSkateUrl, skateboardInquiryUrl } from "@/lib/skateboardAcademy";

const actionClass = "inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[#b34724] px-6 py-3 font-bold text-white hover:bg-[#96391b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b34724] focus-visible:ring-offset-4 motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[.97]";
const linkClass = "inline-flex min-h-11 items-center gap-2 rounded-lg font-semibold underline decoration-current/30 underline-offset-4 hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-4";

type IllustrativeImageProps = { src: string; alt: string; isSpanish: boolean; eager?: boolean };
function IllustrativeImage({ src, alt, isSpanish, eager = false }: IllustrativeImageProps) {
  return src ? (
    <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" fetchPriority={eager ? "high" : "auto"} className="block h-full w-full object-contain" />
  ) : (
    <div role="img" aria-label={alt} className="flex h-full min-h-52 items-center justify-center bg-emerald-100/60 p-8 text-center text-sm text-emerald-900">
      {isSpanish ? "Espacio para una imagen ilustrativa" : "Illustrative image placeholder"}
    </div>
  );
}

/** Native bilingual content without navigation, providers, or browser effects. */
export function SkateboardAcademyContent({ isSpanish }: { isSpanish: boolean }) {
  const [selectedVideoId, setSelectedVideoId] = useState<string>(skateboardVideoId);
  const selectedVideo = skateboardVideos.find(video => video.id === selectedVideoId) ?? skateboardVideos[0];
  const copy = isSpanish ? {
    back: "Volver a los programas", eyebrow: "UOIA × NIIK Skate · Conkal / Mérida",
    title: "Academia de skateboard.", accent: "Encuentra tu propio camino.",
    lead: "Universal One International Academy se ha aliado con NIIK Skate para que niñas y niños desarrollen habilidades, confianza y creatividad sobre la tabla, y crezcan como equipo.",
    welcome: "Desde la primera vez sobre una tabla hasta quienes ya tienen experiencia: aquí hay un siguiente paso para cada skater.",
    inquire: "Pregunta por las clases", watch: "Mira una clase real", partner: "Conoce a nuestro aliado",
    publicDays: "Viernes y sábado", publicLabel: "Clases abiertas al público", location: "Conkal / Mérida, Yucatán",
    levels: "Principiantes y skaters con experiencia", locationLabel: "Para familias de la zona", levelsLabel: "Cada quien a su ritmo",
    heroAlt: "Imagen ilustrativa generada con IA de un half-pipe; no representa las instalaciones ni estudiantes reales de UOIA.",
    imageNote: "Imagen ilustrativa generada con IA. No representa estudiantes ni instalaciones reales.",
    scheduleEyebrow: "Dos formas de aprender", scheduleTitle: "En la escuela. Y con la comunidad.",
    academyLabel: "Para estudiantes de la academia", academyTime: "Dos veces por semana",
    academyBody: "Los estudiantes de Universal One International Academy entrenan dos veces por semana durante la jornada escolar como parte de su experiencia educativa.",
    publicTime: "Viernes y sábado", publicBody: "Clases de skateboard abiertas al público para niñas y niños de Conkal y Mérida. No es necesario estar inscrito en UOIA para participar.",
    scheduleNote: "Consulta con el equipo los horarios, precios y requisitos de equipo antes de asistir.",
    valuesTitle: "Mucho más que aprender un truco.",
    values: [
      { title: "Habilidades", body: "Trabajar el equilibrio, el control de la tabla y una progresión consciente." },
      { title: "Confianza", body: "Atreverse a intentar y reconocer cada pequeño avance." },
      { title: "Creatividad", body: "Explorar distintas líneas y encontrar una forma propia de moverse." },
      { title: "Equipo", body: "Aprender juntos, respetar los turnos y animarse entre compañeros." },
    ],
    videoEyebrow: "El programa en movimiento", videoTitle: "Así se vive una clase.",
    videoBody: "Este video original muestra una clase real: práctica de equilibrio e impulso, apoyo físico del instructor y una demostración en quarter-pipe. Se ven un quarter-pipe pequeño verde y azul, otro más grande con la marca NIIK Skate y plataformas bajas de madera.",
    videoNote: "El video de la clase es real; las imágenes ilustrativas de esta página no documentan las instalaciones.",
    videoFrameTitle: "Clase real de skateboard de UOIA con NIIK Skate", videoFallback: "Ver el video original en YouTube",
    galleryEyebrow: "Visualiza el aprendizaje", galleryTitle: "Equilibrio, control y nuevas líneas.",
    galleryNote: "Imágenes ilustrativas generadas con IA: son marcadores de posición, no fotografías de estudiantes ni instalaciones reales.",
    miniRamp: "Mini-rampa", cones: "Conos y control", rail: "Riel bajo", halfPipe: "Half-pipe",
    galleryAlt: "Imagen ilustrativa generada con IA; no representa estudiantes ni instalaciones reales:",
    goalEyebrow: "Un equipo que apenas comienza", goalTitle: "Un nuevo equipo. Una meta compartida.",
    goalBody: "Nuestro equipo de skateboard está empezando. La meta es preparar al equipo para una competencia nacional de skateboarding en marzo de 2027, paso a paso y con trabajo en conjunto.",
    goalNote: "Es una meta de preparación, no una participación confirmada ni una garantía de resultados en competencia.",
    safetyEyebrow: "Prepararse también es aprender", safetyTitle: "Protección primero. Progreso con guía.",
    safetyItems: ["Recomendamos casco, rodilleras, coderas y calzado cerrado.", "Confirma con el coach el equipo necesario, los requisitos de la tabla y la preparación de tu hijo o hija antes de la clase.", "Madres, padres y tutores: acompañen la preparación, compartan sus dudas y apoyen cada avance."],
    safetyNote: "Pregunta qué equipo debes llevar; no des por hecho que se proporcionan tablas o protecciones.",
    finalEyebrow: "El siguiente paso empieza con una conversación", finalTitle: "Hablemos de su primera clase.",
    finalBody: "Nuestro equipo puede orientarte sobre las clases públicas de viernes y sábado, los horarios, los precios y los requisitos de equipo. Padres y tutores son parte de esta conversación.",
    finalAction: "Contacta al equipo", contactNote: "Encuentra los datos de contacto y envía tu consulta en nuestra página de Contacto.",
  } : {
    back: "Back to programs", eyebrow: "UOIA × NIIK Skate · Conkal / Mérida",
    title: "Skateboard Academy.", accent: "Find your own line.",
    lead: "Universal One International Academy has partnered with NIIK Skate to help kids build skills, confidence and creativity on a board, and grow together as a team.",
    welcome: "From first-timers stepping onto a board to more experienced riders: there is a next step for every skater.",
    inquire: "Ask about classes", watch: "Watch a real class", partner: "Meet our partner",
    publicDays: "Friday and Saturday", publicLabel: "Classes open to the public", location: "Conkal / Mérida, Yucatán",
    levels: "First-timers & experienced riders", locationLabel: "For local families", levelsLabel: "Progress at your own pace",
    heroAlt: "AI-generated illustrative half-pipe image; not actual UOIA facilities or students.",
    imageNote: "AI-generated illustrative image. Not actual students or facilities.",
    scheduleEyebrow: "Two ways to learn", scheduleTitle: "At school. And with the community.",
    academyLabel: "For academy students", academyTime: "Twice weekly",
    academyBody: "Universal One International Academy students train twice weekly during the school day as part of their learning experience.",
    publicTime: "Friday and Saturday", publicBody: "Public skateboard classes for kids in Conkal and Mérida. Children do not need to be enrolled at UOIA to participate.",
    scheduleNote: "Ask the team to confirm hours, pricing and equipment requirements before attending.",
    valuesTitle: "More than learning a trick.",
    values: [
      { title: "Skills", body: "Work on balance, board control and thoughtful progression." },
      { title: "Confidence", body: "Find the courage to try and recognize each small step forward." },
      { title: "Creativity", body: "Explore different lines and discover a personal way to move." },
      { title: "Teamwork", body: "Learn together, take turns and cheer each other on." },
    ],
    videoEyebrow: "The program in motion", videoTitle: "A real class. Real practice.",
    videoBody: "This original video shows a real class: balance and pushing practice, hands-on instructor support and a quarter-pipe demonstration. You can see a small green and blue quarter-pipe, a larger NIIK Skate branded quarter-pipe and low wooden practice platforms.",
    videoNote: "The class video is real; the illustrative images on this page do not document the facilities.",
    videoFrameTitle: "Real UOIA skateboard class with NIIK Skate", videoFallback: "Watch the original video on YouTube",
    galleryEyebrow: "Picture the learning", galleryTitle: "Balance, control and new lines.",
    galleryNote: "AI-generated illustrative placeholders: these are not photographs of actual students or facilities.",
    miniRamp: "Mini-ramp", cones: "Cones & control", rail: "Low rail", halfPipe: "Half-pipe",
    galleryAlt: "AI-generated illustrative image, not actual students or facilities:",
    goalEyebrow: "A squad just getting started", goalTitle: "A new squad. A shared goal.",
    goalBody: "Our skateboard squad is just starting. The goal is to prepare the team for a national skateboarding competition in March 2027, building toward it one step at a time, together.",
    goalNote: "This is a preparation goal, not confirmed competition entry or a guarantee of competition results.",
    safetyEyebrow: "Preparation is part of learning", safetyTitle: "Protection first. Coach-guided progress.",
    safetyItems: ["We recommend a helmet, knee and elbow pads, and closed-toe shoes.", "Confirm equipment needs, board requirements and your child's readiness with the coach before class.", "Parents and guardians: help with preparation, share your questions and support each step forward."],
    safetyNote: "Ask what equipment to bring; do not assume boards or protective gear are supplied.",
    finalEyebrow: "The next step starts with a conversation", finalTitle: "Let's talk about their first class.",
    finalBody: "Our team can help with Friday and Saturday public classes, hours, pricing and equipment requirements. Parents and guardians are part of the conversation.",
    finalAction: "Contact the team", contactNote: "Find contact details and send your inquiry through our existing Contact page.",
  };
  const gallery = [
    { src: skateboardMedia.miniRamp, label: copy.miniRamp },
    { src: skateboardMedia.cones, label: copy.cones },
    { src: skateboardMedia.rail, label: copy.rail },
    { src: skateboardMedia.hero, label: copy.halfPipe },
  ];

  return (
    <main lang={isSpanish ? "es" : "en"} translate="no" className="notranslate bg-[#fbf8f1] pt-24 text-emerald-950">
      <section className="relative border-b border-emerald-900/10 pb-14 pt-8 sm:pb-20 lg:pt-14">
        <div className="container">
          <a href="/#programs" className={`${linkClass} mb-8 text-sm text-emerald-800`}><ArrowLeft aria-hidden="true" className="h-4 w-4" />{copy.back}</a>
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-14">
            <div>
              <p className="text-xs font-bold uppercase leading-6 tracking-[.16em] text-[#9d3c1e]">{copy.eyebrow}</p>
              <h1 className="mt-5 text-4xl font-black leading-[1.06] tracking-tight sm:text-5xl xl:text-6xl">{copy.title}<span className="mt-2 block text-emerald-700">{copy.accent}</span></h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-emerald-950/80">{copy.lead}</p>
              <p className="mt-4 max-w-xl text-base leading-7 text-emerald-950/75">{copy.welcome}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href={skateboardInquiryUrl} className={actionClass}>{copy.inquire}<ArrowRight aria-hidden="true" className="h-4 w-4" /></a>
                <a href="#skateboard-class-video" className={`${linkClass} text-emerald-800`}>{copy.watch}</a>
              </div>
              <p className="mt-6 text-sm text-emerald-950/75">{copy.partner}: <a href={niikSkateUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>NIIK Skate<ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /></a></p>
            </div>
            <figure className="relative rounded-[2rem] border border-emerald-900/10 bg-[#eee8dc] p-3 shadow-[0_24px_70px_-35px_rgba(6,78,59,.3)] sm:p-4 lg:mt-12">
              <div aria-hidden="true" className="absolute -top-3 left-8 h-1.5 w-20 rounded-full bg-[#b34724]" />
              <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-emerald-100/50"><IllustrativeImage src={skateboardMedia.hero} alt={copy.heroAlt} isSpanish={isSpanish} eager /></div>
              <figcaption className="px-2 pb-1 pt-3 text-xs leading-5 text-emerald-950/75">{copy.imageNote}</figcaption>
            </figure>
          </div>
          <dl className="mt-12 grid gap-4 rounded-2xl border border-emerald-900/10 bg-white/75 p-6 sm:grid-cols-3 sm:gap-8">
            {[
              { Icon: CalendarDays, label: copy.publicLabel, value: copy.publicDays },
              { Icon: MapPin, label: copy.locationLabel, value: copy.location },
              { Icon: HeartHandshake, label: copy.levelsLabel, value: copy.levels },
            ].map(({ Icon, label, value }) => <div key={label}><dt className="flex items-center gap-2 text-xs font-semibold text-emerald-800"><Icon aria-hidden="true" className="h-4 w-4" />{label}</dt><dd className="mt-2 text-base font-bold">{value}</dd></div>)}
          </dl>
        </div>
      </section>

      <section aria-labelledby="skateboard-schedule-heading" className="container py-14 sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#9d3c1e]">{copy.scheduleEyebrow}</p>
        <h2 id="skateboard-schedule-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{copy.scheduleTitle}</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <article className="rounded-3xl border border-emerald-900/15 bg-emerald-50 p-7 sm:p-9">
            <p className="text-sm font-semibold text-emerald-800">{copy.academyLabel}</p>
            <h3 className="mt-3 text-2xl font-bold">{copy.academyTime}</h3>
            <p className="mt-4 leading-7 text-emerald-950/80">{copy.academyBody}</p>
          </article>
          <article className="rounded-3xl border border-[#b34724]/20 bg-[#fff0e5] p-7 sm:p-9">
            <p className="text-sm font-semibold text-[#9d3c1e]">{copy.publicLabel}</p>
            <h3 className="mt-3 text-2xl font-bold">{copy.publicTime}</h3>
            <p className="mt-4 leading-7 text-emerald-950/80">{copy.publicBody}</p>
          </article>
        </div>
        <p className="mt-5 text-sm leading-6 text-emerald-950/75">{copy.scheduleNote}</p>
        <h2 className="mt-14 text-2xl font-bold sm:text-3xl">{copy.valuesTitle}</h2>
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {copy.values.map(({ title, body }, index) => <article key={title} className="border-t-2 border-[#b34724]/40 pt-5"><p aria-hidden="true" className="text-xs font-bold tracking-widest text-[#9d3c1e]">0{index + 1}</p><h3 className="mt-3 text-xl font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-emerald-950/75">{body}</p></article>)}
        </div>
      </section>

      <section id="skateboard-class-video" aria-labelledby="skateboard-video-heading" className="scroll-mt-24 border-y border-emerald-900/10 bg-emerald-950 py-14 text-white sm:py-20">
        <div className="container grid items-center gap-10 lg:grid-cols-[1fr_.85fr] lg:gap-20">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-orange-200">{copy.videoEyebrow}</p>
            <h2 id="skateboard-video-heading" className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">{copy.videoTitle}</h2>
            <p className="mt-6 text-lg leading-8 text-white/85">{selectedVideoId === skateboardVideoId ? copy.videoBody : (isSpanish ? selectedVideo.captionEs : selectedVideo.captionEn)}</p>
            <p className="mt-5 text-sm leading-6 text-emerald-100/80">{copy.videoNote}</p>
            <div role="group" aria-label={isSpanish ? "Elige un video de clase" : "Choose a class video"} className="mt-7 grid gap-3">
              {skateboardVideos.map((video, index) => <button key={video.id} type="button" aria-pressed={selectedVideoId === video.id} onClick={() => setSelectedVideoId(video.id)} className={`flex min-h-12 items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-200 ${selectedVideoId === video.id ? "border-orange-200 bg-orange-100 text-emerald-950" : "border-white/30 text-white hover:bg-white/10"}`}><span aria-hidden="true" className="font-mono">0{index + 1}</span><span>{isSpanish ? video.labelEs : video.labelEn}</span></button>)}
            </div>
            <a href={`https://www.youtube.com/shorts/${selectedVideoId}`} target="_blank" rel="noopener noreferrer" className={`${linkClass} mt-6 text-orange-100 focus-visible:ring-orange-200 focus-visible:ring-offset-emerald-950`}>{copy.videoFallback}<ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
          </div>
          <div className="mx-auto w-full max-w-[420px]">
            <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-white/20 bg-black shadow-2xl" style={skateboardMedia.videoPoster ? { backgroundImage: `url(${skateboardMedia.videoPoster})`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" } : undefined}>
              <iframe key={selectedVideoId} className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${selectedVideoId}?controls=1&rel=0&playsinline=1`} title={copy.videoFrameTitle} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="skateboard-gallery-heading" className="container py-14 sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#9d3c1e]">{copy.galleryEyebrow}</p>
        <h2 id="skateboard-gallery-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{copy.galleryTitle}</h2>
        <p id="skateboard-gallery-note" className="mt-4 max-w-3xl rounded-xl border border-[#b34724]/20 bg-[#fff0e5] px-4 py-3 text-sm leading-6 text-[#82341c]">{copy.galleryNote}</p>
        <div aria-describedby="skateboard-gallery-note" className="mt-7 grid gap-5 sm:grid-cols-2">
          {gallery.map(({ src, label }) => <figure key={label} className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white"><div className="aspect-[4/3] bg-[#eee8dc]"><IllustrativeImage src={src} alt={`${copy.galleryAlt} ${label}.`} isSpanish={isSpanish} /></div><figcaption className="px-5 py-4 text-sm font-semibold">{label}</figcaption></figure>)}
        </div>
      </section>

      <section aria-labelledby="skateboard-goal-heading" className="container pb-14 sm:pb-20">
        <div className="grid gap-6 rounded-3xl border border-emerald-900/15 bg-[#e9eee3] p-7 sm:p-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-12">
          <div><p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-800">{copy.goalEyebrow}</p><h2 id="skateboard-goal-heading" className="mt-4 text-3xl font-bold tracking-tight">{copy.goalTitle}</h2></div>
          <div><p className="text-lg leading-8 text-emerald-950/85">{copy.goalBody}</p><p className="mt-4 text-sm leading-6 text-emerald-950/75">{copy.goalNote}</p></div>
        </div>
      </section>

      <section aria-labelledby="skateboard-safety-heading" className="border-y border-emerald-900/10 bg-white/75 py-14 sm:py-20">
        <div className="container grid gap-8 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
          <div><ShieldCheck aria-hidden="true" className="mb-5 h-9 w-9 text-emerald-700" /><p className="text-xs font-bold uppercase tracking-[.16em] text-[#9d3c1e]">{copy.safetyEyebrow}</p><h2 id="skateboard-safety-heading" className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{copy.safetyTitle}</h2></div>
          <div><ul className="space-y-4">{copy.safetyItems.map(item => <li key={item} className="flex gap-3 text-base leading-7 text-emerald-950/80"><span aria-hidden="true" className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b34724]" /><span>{item}</span></li>)}</ul><p className="mt-5 text-sm leading-6 text-emerald-950/75">{copy.safetyNote}</p></div>
        </div>
      </section>

      <section className="container py-14 sm:py-20">
        <div className="max-w-3xl border-l-4 border-[#b34724] pl-6 sm:pl-9">
          <p className="text-xs font-bold uppercase leading-6 tracking-[.16em] text-[#9d3c1e]">{copy.finalEyebrow}</p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{copy.finalTitle}</h2>
          <p className="mt-5 text-lg leading-8 text-emerald-950/80">{copy.finalBody}</p>
          <a href={skateboardInquiryUrl} className={`${actionClass} mt-7`}>{copy.finalAction}<ArrowRight aria-hidden="true" className="h-4 w-4" /></a>
          <p className="mt-4 text-sm leading-6 text-emerald-950/75">{copy.contactNote}</p>
        </div>
      </section>
    </main>
  );
}

export default function SkateboardAcademy() {
  const { language } = useLanguage();
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); }, []);
  return <div className="min-h-screen bg-[#fbf8f1]"><NavBar /><SkateboardAcademyContent isSpanish={language === "es"} /><Footer /></div>;
}
