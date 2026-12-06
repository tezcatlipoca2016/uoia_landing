import { ArrowRight, ExternalLink, Keyboard, Network, BookOpen } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { edTechTools } from "@/lib/edTechTools";
import SoftwareScreenshotPreview from "@/components/SoftwareScreenshotPreview";

const icons = [Keyboard, Network, BookOpen];
export default function EdTechToolsFeature({ isSpanish }: { isSpanish: boolean }) {
  const language = isSpanish ? "es" : "en";
  return (
    <section id="learning-software" aria-labelledby="edtech-feature-title" lang={language} translate="no" className="notranslate scroll-mt-24 border-y border-emerald-100 bg-[#f8f5ec] py-16 text-emerald-950 sm:py-20">
      <div className="container">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-800">{isSpanish ? "Software educativo que usan nuestros estudiantes" : "Learning software our students use"}</p>
            <h2 id="edtech-feature-title" className="mt-3 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{isSpanish ? "Herramientas del aula. También para tu homeschool." : "Classroom tools. Ready for your homeschool."}</h2>
            <p className="mt-4 text-base leading-7 text-emerald-950/80">{isSpanish ? "Mecanografía, habilidades digitales y lectura bilingüe en tres plataformas de aprendizaje. Explora las herramientas o elige una licencia semestral o anual para aprender desde casa." : "Typing, digital skills, and bilingual reading across three learning platforms. Explore the tools or choose semester and annual licensing for learning at home."}</p>
          </div>
          <Button asChild className="min-h-12 whitespace-normal rounded-xl bg-emerald-800 px-5 py-3 text-white hover:bg-emerald-900">
            <Link href="/learning-software">{isSpanish ? "Ver opciones de licencia" : "Explore license options"}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
          </Button>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {edTechTools.map((tool, index) => {
            const Icon = icons[index];
            return (
              <article key={tool.id} className="flex min-w-0 flex-col rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
                <SoftwareScreenshotPreview toolId={tool.id} isSpanish={isSpanish} className="mb-6" />
                <div className="flex items-center justify-between gap-3">
                  <img src={tool.logo} alt="" aria-hidden="true" className="h-16 w-16 rounded-xl bg-white object-contain p-1" loading="lazy" />
                  <Icon className="h-7 w-7 text-emerald-700" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-2xl font-black">{tool.title}</h3>
                <p className="mt-2 min-h-10 text-xs font-bold uppercase leading-5 tracking-wide text-emerald-800">{tool.subtitle[language]}</p>
                <p className="mt-4 flex-1 text-sm leading-7 text-emerald-950/80">{tool.description[language]}</p>
                <a href={tool.url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg font-bold text-emerald-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800">{isSpanish ? "Abrir herramienta" : "Open learning tool"}<ExternalLink className="h-4 w-4" aria-hidden="true" /><span className="sr-only">{isSpanish ? " (pestaña nueva)" : " (new tab)"}</span></a>
              </article>
            );
          })}
        </div>
        <div className="mt-6 rounded-2xl border border-emerald-800/20 bg-emerald-50 p-5 text-emerald-950"><p className="text-sm leading-7"><strong>{isSpanish ? "Estudiantes inscritos de Universal One: acceso incluido, sin pagar." : "Enrolled Universal One students: included access, no payment."}</strong> {isSpanish ? "Usa el código escolar que te dio tu docente." : "Use the school code your teacher gave you."}</p><Link href="/student-software" className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg font-bold text-emerald-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800">{isSpanish ? "Entrar con código escolar" : "Enter with school code"}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link></div>
        <p className="mt-5 text-sm leading-6 text-emerald-950/75">{isSpanish ? "Licencias UOIA: un estudiante o una familia de hasta cuatro estudiantes. Cada plataforma gestiona su propio inicio de sesión; el equipo confirma y activa el acceso." : "UOIA licenses: one student or a family of up to four learners. Each platform has its own sign-in; the team confirms and activates access."}</p>
      </div>
    </section>
  );
}
