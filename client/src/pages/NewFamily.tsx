import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import ParentResourcesCard from "@/components/ParentResourcesCard";
import EnrollmentRequirements from "@/components/EnrollmentRequirements";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowRight, CalendarDays, CheckCircle2, ClipboardCheck, HeartHandshake, MailCheck, MapPin } from "lucide-react";

const steps = [
  {
    icon: ClipboardCheck,
    en: { title: "1. Explore your options", body: "Review the family media kit, choose a pathway, and write down the questions that matter most to your student." },
    es: { title: "1. Explora tus opciones", body: "Revisa el media kit para familias, elige una ruta y anota las preguntas más importantes para tu estudiante." },
  },
  {
    icon: CalendarDays,
    en: { title: "2. Meet us in person", body: "Schedule a visit to see the campus, meet educators, and talk through the learning environment with Admissions." },
    es: { title: "2. Conócenos en persona", body: "Agenda una visita para conocer el campus, a los educadores y conversar sobre el ambiente de aprendizaje con Admisiones." },
  },
  {
    icon: HeartHandshake,
    en: { title: "3. Share your student’s story", body: "Complete the admissions inquiry when your family is ready. We use it to begin an individual conversation, not an automatic decision." },
    es: { title: "3. Comparte la historia de tu estudiante", body: "Completa la solicitud cuando tu familia esté lista. La usamos para iniciar una conversación individual, no para tomar una decisión automática." },
  },
  {
    icon: MailCheck,
    en: { title: "4. Confirm the next step", body: "Admissions follows up to confirm availability, the appropriate pathway, and any visit, assessment, scholarship, or enrollment steps." },
    es: { title: "4. Confirma el siguiente paso", body: "Admisiones te contacta para confirmar disponibilidad, la ruta adecuada y cualquier paso de visita, evaluación, beca o inscripción." },
  },
];

export default function NewFamily() {
  const { language } = useLanguage();
  const spanish = language === "es";
  const copy = spanish
    ? {
        eyebrow: "Guía de nuevas familias",
        title: "Un comienzo claro para tu familia.",
        lead: "Esta página reúne los recursos, la visita y el proceso de admisión para que puedas avanzar con calma y con información clara.",
        guideTitle: "Qué puedes esperar",
        guideBody: "La admisión se basa en una conversación individual. Los materiales describen el programa; Admisiones confirma de manera personal los lugares, la colegiatura, las becas y los siguientes pasos.",
        visit: "Agenda una visita", apply: "Inicia tu solicitud", map: "Conoce el campus en Mérida",
      }
    : {
        eyebrow: "New family guide",
        title: "A clear beginning for your family.",
        lead: "This page brings together the resources, visit, and admissions process so you can move forward calmly with clear information.",
        guideTitle: "What you can expect",
        guideBody: "Admissions begins with an individual conversation. The materials describe the program; Admissions confirms availability, tuition, scholarships, and next steps personally.",
        visit: "Schedule a visit", apply: "Start your inquiry", map: "Explore the Mérida campus",
      };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <NavBar />
      <main className="notranslate pt-20" translate="no" lang={language}>
        <section className="overflow-hidden bg-[radial-gradient(circle_at_85%_10%,rgba(45,212,191,.23),transparent_30%),linear-gradient(135deg,#081c31,#0f766e)] px-4 py-16 text-white sm:py-20">
          <div className="container grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-teal-200/30 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[.16em] text-teal-100"><CheckCircle2 className="h-4 w-4" /> {copy.eyebrow}</p>
              <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.05] sm:text-5xl">{copy.title}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-white/80">{copy.lead}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="/schedule-visit"><Button className="h-12 bg-lime-300 px-6 font-black text-slate-950 hover:bg-lime-200">{copy.visit}<ArrowRight className="ml-2 h-4 w-4" /></Button></a>
                <a href="/apply"><Button variant="outline" className="h-12 border-white/40 bg-white/10 px-6 font-black text-white hover:bg-white/20 hover:text-white">{copy.apply}</Button></a>
              </div>
            </div>
            <div className="rounded-3xl border border-white/15 bg-slate-950/35 p-6 backdrop-blur">
              <MapPin className="h-8 w-8 text-lime-300" />
              <h2 className="mt-4 text-2xl font-black">{copy.map}</h2>
              <p className="mt-3 text-sm leading-6 text-white/75">{spanish ? "Nuestro equipo puede ayudarte a preparar una visita al campus y a comprender qué ruta puede funcionar mejor para tu estudiante." : "Our team can help prepare a campus visit and explain which pathway may fit your student best."}</p>
              <div className="mt-5 rounded-2xl bg-white/10 p-4 text-sm font-semibold text-teal-100">Calle 18 101, Conkal, Yucatán · {spanish ? "a 13 km de Mérida" : "13 km from Mérida"}</div>
            </div>
          </div>
        </section>

        <section className="container py-14 sm:py-18">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase tracking-[.16em] text-teal-700">{copy.guideTitle}</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">{spanish ? "Una ruta simple, con acompañamiento humano." : "A simple route, with human guidance."}</h2>
            <p className="mt-3 text-base leading-7 text-slate-600">{copy.guideBody}</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {steps.map((step) => {
              const item = spanish ? step.es : step.en;
              const Icon = step.icon;
              return <article key={item.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-100 text-teal-700"><Icon className="h-5 w-5" /></div><h3 className="mt-4 text-lg font-black text-slate-950">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{item.body}</p></article>;
            })}
          </div>
        </section>

        <section className="container pb-10"><EnrollmentRequirements isSpanish={spanish} /></section>
        <section className="container pb-16"><ParentResourcesCard /></section>
      </main>
      <Footer />
    </div>
  );
}
