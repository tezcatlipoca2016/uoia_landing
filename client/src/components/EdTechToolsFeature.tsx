import {
  ArrowRight,
  ExternalLink,
  Keyboard,
  Network,
  BookOpen,
  Calculator,
  BarChart3,
  Trophy,
  Gamepad2,
  type LucideIcon,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { learningSoftwareDirectory } from "@/lib/learningSoftwareDirectory";
import SoftwareScreenshotPreview from "@/components/SoftwareScreenshotPreview";

const icons: Record<string, LucideIcon> = {
  typebridge: Keyboard,
  starnetquest: Network,
  amoxcalli: BookOpen,
  "numera-quests": Calculator,
  "uni-forex": BarChart3,
  "uni1-stars-fc": Trophy,
  "steam-arcade": Gamepad2,
};

export default function EdTechToolsFeature({ isSpanish }: { isSpanish: boolean }) {
  const language = isSpanish ? "es" : "en";
  return (
    <section id="learning-software" aria-labelledby="edtech-feature-title" lang={language} translate="no" className="notranslate scroll-mt-24 border-y border-emerald-100 bg-[#f8f5ec] py-16 text-emerald-950 sm:py-20">
      <div className="container">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-800">{isSpanish ? "Software educativo que usan nuestros estudiantes" : "Learning software our students use"}</p>
            <h2 id="edtech-feature-title" className="mt-3 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{isSpanish ? "Herramientas del aula. También para tu homeschool." : "Classroom tools. Ready for your homeschool."}</h2>
            <p className="mt-4 text-base leading-7 text-emerald-950/80">{isSpanish ? "Explora siete recursos de aprendizaje: mecanografía, habilidades digitales, lectura bilingüe, matemáticas, educación financiera, fútbol y juegos educativos del mundo. Las licencias semestrales y anuales de UOIA cubren únicamente Typebridge, StarNet Quest y Amoxcalli." : "Explore seven learning resources for typing, digital skills, bilingual reading, math, financial literacy, soccer and world educational games. Semester and annual UOIA licenses cover only Typebridge, StarNet Quest and Amoxcalli."}</p>
          </div>
          <Button asChild className="min-h-12 whitespace-normal rounded-xl bg-emerald-800 px-5 py-3 text-white hover:bg-emerald-900">
            <Link href="/learning-software">{isSpanish ? "Ver opciones de licencia" : "Explore license options"}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
          </Button>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {learningSoftwareDirectory.map(resource => {
            const Icon = icons[resource.id] ?? BookOpen;
            return (
              <article key={resource.id} data-learning-resource={resource.id} aria-labelledby={`feature-${resource.id}-title`} className="row-span-6 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
                <SoftwareScreenshotPreview toolId={resource.id} isSpanish={isSpanish} className="mb-6" />
                <div data-resource-branding className="flex items-center justify-between gap-3">
                  {resource.logo ? <img src={resource.logo} width="64" height="64" alt="" aria-hidden="true" className="h-16 w-16 rounded-xl bg-white object-contain p-1" loading="lazy" /> : <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-emerald-50 p-1"><Icon className="h-8 w-8 text-emerald-800" aria-hidden="true" /></span>}
                  <Icon className="h-7 w-7 text-emerald-700" aria-hidden="true" />
                </div>
                <h3 id={`feature-${resource.id}-title`} className="mt-5 text-2xl font-black">{resource.title[language]}</h3>
                <p className="mt-2 min-h-10 text-xs font-bold uppercase leading-5 tracking-wide text-emerald-800">{resource.tagline[language]}</p>
                <p className="mt-4 text-sm leading-7 text-emerald-950/80">{resource.description[language]}</p>
                <a href={resource.url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg font-bold text-emerald-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800">{resource.actionLabel[language]}<ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="sr-only">{isSpanish ? " (pestaña nueva)" : " (new tab)"}</span></a>
              </article>
            );
          })}
        </div>
        <div className="mt-6 rounded-2xl border border-emerald-800/20 bg-emerald-50 p-5 text-emerald-950"><p className="text-sm leading-7"><strong>{isSpanish ? "Estudiantes inscritos de Universal One: acceso incluido, sin pagar." : "Enrolled Universal One students: included access, no payment."}</strong> {isSpanish ? "El acceso con código escolar incluye únicamente Typebridge, StarNet Quest y Amoxcalli. Usa el código que te dio tu docente." : "School-code access covers only Typebridge, StarNet Quest and Amoxcalli. Use the code your teacher gave you."}</p><Link href="/student-software" className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg font-bold text-emerald-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800">{isSpanish ? "Entrar con código escolar" : "Enter with school code"}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link></div>
        <p className="mt-5 text-sm leading-6 text-emerald-950/75">{isSpanish ? "Las licencias UOIA para estas tres herramientas cubren a un estudiante o una familia de hasta cuatro estudiantes; el equipo confirma y activa el acceso. Numera, UNI Forex y UNI1 Stars FC gestionan su acceso por separado. STEAM Arcade es público y guarda el progreso en tu navegador, sin cuenta." : "UOIA licenses for these three tools cover one student or a family of up to four learners; the team confirms and activates access. Numera, UNI Forex and UNI1 Stars FC manage access separately. STEAM Arcade is public and saves progress in your browser, without an account."}</p>
      </div>
    </section>
  );
}
