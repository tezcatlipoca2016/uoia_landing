import { useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Expand, MapPin, Mountain, X } from "lucide-react";
import { Link } from "wouter";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type StudyTravelFeatureProps = { isSpanish: boolean };

const denverPhotos = [
  {
    id: "red-rocks-running", src: "/manus-storage/public/red-rocks-running_9dfda3ee.webp", width: 1600, height: 1200,
    label: "Red Rocks running", labelEs: "Correr en Red Rocks",
    caption: "Red Rocks · Morrison, Colorado", captionEs: "Red Rocks · Morrison, Colorado",
    detail: "Stair running and outdoor inspiration in the Denver area.", detailEs: "Correr en las escaleras e inspirarse al aire libre cerca de Denver.",
    alt: "Runners exercising on the amphitheatre stairs at Red Rocks in Morrison, Colorado", altEs: "Personas corriendo en las escaleras del anfiteatro Red Rocks en Morrison, Colorado",
    source: "http://earlymorningrun.blogspot.com/2015/09/a-red-rocks-workout-for-beginners.html", credit: "Early Morning Run", illustrative: false,
  },
  {
    id: "cu-buffs-stadium", src: "/manus-storage/public/folsom-field_6e9a1d2d.webp", width: 1140, height: 641,
    label: "CU Buffs stadium", labelEs: "Estadio de CU Buffs",
    caption: "Folsom Field · Boulder, Colorado", captionEs: "Folsom Field · Boulder, Colorado",
    detail: "Home of the CU Buffs in nearby Boulder—a Colorado campus landmark.", detailEs: "Casa de CU Buffs en la cercana ciudad de Boulder, un referente universitario de Colorado.",
    alt: "Aerial view of CU Buffs Folsom Field stadium and campus in Boulder, Colorado", altEs: "Vista aérea del estadio Folsom Field de CU Buffs y del campus en Boulder, Colorado",
    source: "https://www.9news.com/article/sports/ncaa/ncaaf/folsom-field-100-years/73-ee3932f8-2f36-47ab-bd5b-961d8e2f01a7", credit: "9NEWS", illustrative: false,
  },
  {
    id: "football-8v8", src: "/manus-storage/public/football-8v8_86da9afd.webp", width: 1600, height: 1067,
    label: "8v8 football", labelEs: "Fútbol americano 8v8",
    caption: "8v8 American football", captionEs: "Fútbol americano 8 contra 8",
    detail: "Teamwork, communication and football fundamentals.", detailEs: "Trabajo en equipo, comunicación y fundamentos del fútbol americano.",
    alt: "AI illustration of teenage students practicing American football on a Colorado field", altEs: "Ilustración creada con IA de adolescentes practicando fútbol americano en un campo de Colorado",
    source: null, credit: null, illustrative: true,
  },
  {
    id: "soccer", src: "/manus-storage/public/soccer_ed2e5f09.webp", width: 1600, height: 1067,
    label: "Fútbol / soccer", labelEs: "Fútbol",
    caption: "Fútbol / soccer", captionEs: "Fútbol",
    detail: "A shared language on the pitch: skill, confidence and connection.", detailEs: "Un idioma compartido en la cancha: técnica, confianza y conexión.",
    alt: "AI illustration of international teenage students playing soccer on an outdoor field", altEs: "Ilustración creada con IA de adolescentes internacionales jugando fútbol al aire libre",
    source: null, credit: null, illustrative: true,
  },
  {
    id: "volleyball", src: "/manus-storage/public/volleyball_498f1d92.webp", width: 1600, height: 1067,
    label: "Volleyball", labelEs: "Voleibol",
    caption: "Volleyball", captionEs: "Voleibol",
    detail: "Practice coordination, teamwork and communication across the net.", detailEs: "Practicar coordinación, trabajo en equipo y comunicación en la cancha.",
    alt: "AI illustration of teenage students practicing volleyball in a school gym", altEs: "Ilustración creada con IA de adolescentes practicando voleibol en un gimnasio escolar",
    source: null, credit: null, illustrative: true,
  },
  {
    id: "baseball", src: "/manus-storage/public/baseball_45d08118.webp", width: 1600, height: 1067,
    label: "Baseball", labelEs: "Béisbol",
    caption: "Baseball", captionEs: "Béisbol",
    detail: "Build focus and technique, one practice at a time.", detailEs: "Desarrollar concentración y técnica en cada entrenamiento.",
    alt: "AI illustration of students learning baseball with a coach on a Colorado diamond", altEs: "Ilustración creada con IA de estudiantes aprendiendo béisbol con un entrenador en Colorado",
    source: null, credit: null, illustrative: true,
  },
  {
    id: "track", src: "/manus-storage/public/track_02f3ea78.webp", width: 1600, height: 1067,
    label: "Track", labelEs: "Atletismo",
    caption: "Track & running", captionEs: "Atletismo y carrera",
    detail: "Find your pace, develop discipline and grow together.", detailEs: "Encontrar tu ritmo, desarrollar disciplina y crecer en equipo.",
    alt: "AI illustration of international students running on a Colorado athletics track", altEs: "Ilustración creada con IA de estudiantes internacionales corriendo en una pista de atletismo en Colorado",
    source: null, credit: null, illustrative: true,
  },
] as const;

export default function StudyTravelFeature({ isSpanish }: StudyTravelFeatureProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const copy = isSpanish ? {
    eyebrow: "DENVER, COLORADO · ESTUDIA EN EL EXTRANJERO",
    title: "World School Hub en la Ciudad a una Milla de Altura.",
    lead: "Estudia. Practica inglés. Entrena. Descubre Colorado.",
    body: "Nuestro programa de estudios en Denver conecta el aprendizaje con la vida fuera del aula: idiomas en contextos cotidianos, deporte en equipo y nuevas perspectivas para estudiantes internacionales.",
    explore: "Desde Red Rocks, en Morrison, hasta Folsom Field, el estadio de CU Buffs en la cercana ciudad de Boulder, Colorado ofrece un entorno que invita a imaginar lo que sigue.",
    tags: ["Estudios y worldschooling", "Inglés cotidiano", "Deporte y exploración"],
    cta: "Pregunta por el programa de Denver",
    note: "Admisiones confirma edades, fechas, requisitos, actividades y disponibilidad. Las visitas dependen de las reglas de cada sede. No se implica una afiliación con CU ni con Red Rocks.",
    gallery: "Galería de Denver y Colorado", previous: "Ver imagen anterior", next: "Ver siguiente imagen", view: "Ver imagen", expand: "Abrir imagen completa", close: "Cerrar galería", photo: "Imagen", of: "de",
    source: "Foto de destino", illustration: "Ilustración creada con IA",
    disclosure: "Las fotos de Red Rocks y Folsom Field muestran destinos reales. Las cinco imágenes deportivas son ilustrativas, creadas con IA; no son fotos de nuestros estudiantes ni evidencia de un viaje realizado.",
  } : {
    eyebrow: "DENVER, COLORADO · STUDY ABROAD",
    title: "World School Hub in the Mile High City.",
    lead: "Study. Build your English. Train. Discover Colorado.",
    body: "Our Denver study-abroad program connects learning with life beyond the classroom: everyday language practice, team sports and fresh perspectives for international students.",
    explore: "From Red Rocks in Morrison to CU Buffs’ Folsom Field in nearby Boulder, Colorado offers an inspiring setting to picture what comes next.",
    tags: ["Academics & worldschooling", "Everyday English", "Sports & exploration"],
    cta: "Ask about the Denver program",
    note: "Admissions confirms ages, dates, eligibility, activities and availability. Visits depend on venue rules. No affiliation with CU or Red Rocks is implied.",
    gallery: "Denver and Colorado photo gallery", previous: "View previous image", next: "View next image", view: "View image", expand: "Open full image", close: "Close gallery", photo: "Image", of: "of",
    source: "Destination photo", illustration: "AI-generated illustration",
    disclosure: "Red Rocks and Folsom Field are real destination photos. The five sports images are AI-generated illustrations—not photos of our students or evidence of a completed trip.",
  };
  const photo = denverPhotos[activeIndex];
  const label = (item: (typeof denverPhotos)[number]) => isSpanish ? item.labelEs : item.label;
  const caption = isSpanish ? photo.captionEs : photo.caption;
  const detail = isSpanish ? photo.detailEs : photo.detail;
  const alt = isSpanish ? photo.altEs : photo.alt;
  const move = (direction: number) => setActiveIndex(current => (current + direction + denverPhotos.length) % denverPhotos.length);
  const keyboardMove = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  };
  const controls = "grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/25 bg-slate-900 text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 active:scale-[0.97]";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <section id="denver-study-abroad" lang={isSpanish ? "es" : "en"} translate="no" className="notranslate relative overflow-hidden bg-white py-10 sm:py-14" aria-labelledby="denver-hub-title">
        <div className="container">
          <article className="overflow-hidden rounded-3xl border border-emerald-300/20 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white shadow-2xl shadow-slate-950/15">
            <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
              <div className="p-6 sm:p-8 lg:p-10">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-400 text-slate-950"><Mountain className="h-7 w-7" aria-hidden="true" /></span>
                <p className="mt-5 text-xs font-black leading-5 tracking-[0.15em] text-emerald-200">{copy.eyebrow}</p>
                <h2 id="denver-hub-title" className="mt-3 max-w-xl text-3xl font-black leading-tight text-white sm:text-4xl">{copy.title}</h2>
                <p className="mt-4 text-lg font-bold leading-relaxed text-emerald-200">{copy.lead}</p>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200">{copy.body}</p>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">{copy.explore}</p>
                <ul className="mt-5 flex flex-wrap gap-2" aria-label={isSpanish ? "Enfoque del programa" : "Program focus"}>
                  {copy.tags.map(tag => <li key={tag} className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold text-slate-100">{tag}</li>)}
                </ul>
                <Link href="/contact" className="mt-6 inline-flex max-w-full items-center gap-2 rounded-xl bg-emerald-300 px-5 py-3 text-sm font-black text-slate-950 transition-transform duration-150 hover:bg-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white active:scale-[0.97]">{copy.cta}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
                <p className="mt-4 max-w-xl text-xs leading-relaxed text-slate-300">{copy.note}</p>
              </div>
              <div className="min-w-0 p-3 pt-0 sm:p-5 lg:p-6" role="region" aria-label={copy.gallery} aria-roledescription={isSpanish ? "carrusel" : "carousel"} onKeyDown={keyboardMove}>
                <figure className="overflow-hidden rounded-2xl border border-white/15 bg-slate-950">
                  <DialogTrigger asChild>
                    <button type="button" aria-label={`${copy.expand}: ${caption}`} className="group relative block aspect-[4/3] w-full focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-emerald-300"
                      onTouchStart={event => { const touch = event.touches[0]; touchStart.current = { x: touch.clientX, y: touch.clientY }; }}
                      onTouchEnd={event => { const start = touchStart.current; touchStart.current = null; if (!start) return; const end = event.changedTouches[0]; const dx = end.clientX - start.x; const dy = end.clientY - start.y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { event.preventDefault(); move(dx < 0 ? 1 : -1); } }}>
                      <img src={photo.src} alt={alt} width={photo.width} height={photo.height} decoding="async" loading="lazy" className="h-full w-full bg-slate-950 object-contain object-center" />
                      <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg bg-slate-950/80 text-white" aria-hidden="true"><Expand className="h-4 w-4" /></span>
                    </button>
                  </DialogTrigger>
                  <figcaption className="min-h-28 p-4" aria-live="polite" aria-atomic="true">
                    <p className="flex items-start gap-2 text-base font-black text-white"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />{caption}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-200">{detail}</p>
                    <p className="mt-2 text-xs text-emerald-200">{photo.illustrative ? copy.illustration : <>{copy.source} · <a href={photo.source!} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-300">{photo.credit}</a></>}</p>
                  </figcaption>
                </figure>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <button type="button" aria-label={copy.previous} onClick={() => move(-1)} className={controls}><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
                  <p className="text-center text-xs font-bold text-slate-200">{copy.photo} {activeIndex + 1} {copy.of} {denverPhotos.length}</p>
                  <button type="button" aria-label={copy.next} onClick={() => move(1)} className={controls}><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
                </div>
              </div>
            </div>
            <div className="border-t border-white/15 p-4 sm:p-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7" aria-label={isSpanish ? "Elige un destino o deporte" : "Choose a destination or sport"}>
                {denverPhotos.map((item, index) => <button key={item.id} type="button" data-denver-photo={item.id} aria-label={`${copy.view}: ${label(item)}`} aria-pressed={index === activeIndex} onClick={() => setActiveIndex(index)} className={`overflow-hidden rounded-xl border-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 ${index === activeIndex ? "border-emerald-300 bg-emerald-300/10" : "border-white/15 bg-slate-950 hover:border-white/40"}`}>
                  <img src={item.src} alt={isSpanish ? item.altEs : item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" className="aspect-[3/2] w-full bg-slate-950 object-contain object-center" />
                  <span className="block min-h-12 px-2 py-2 text-xs font-bold leading-4 text-white">{label(item)}</span>
                </button>)}
              </div>
              <p className="mt-4 text-xs leading-5 text-slate-300">{copy.disclosure}</p>
            </div>
          </article>
        </div>
      </section>
      <DialogContent showCloseButton={false} className="notranslate max-h-[92dvh] overflow-y-auto border-white/20 bg-slate-950 p-4 text-white sm:max-w-5xl" lang={isSpanish ? "es" : "en"} translate="no" onKeyDown={keyboardMove}>
        <div className="flex items-start justify-between gap-4">
          <div><DialogTitle className="text-base font-bold leading-6 text-white">{caption}</DialogTitle><DialogDescription className="mt-1 text-sm text-slate-300">{detail} · {photo.illustrative ? copy.illustration : `${copy.source} · ${photo.credit}`}</DialogDescription></div>
          <DialogClose asChild><button type="button" aria-label={copy.close} className={controls}><X className="h-5 w-5" aria-hidden="true" /></button></DialogClose>
        </div>
        <img src={photo.src} alt={alt} width={photo.width} height={photo.height} className="max-h-[65dvh] w-full bg-slate-950 object-contain object-center" />
        <div className="flex items-center justify-between gap-3">
          <button type="button" aria-label={copy.previous} onClick={() => move(-1)} className={controls}><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
          <p className="text-xs text-slate-200">{copy.photo} {activeIndex + 1} {copy.of} {denverPhotos.length}</p>
          <button type="button" aria-label={copy.next} onClick={() => move(1)} className={controls}><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
