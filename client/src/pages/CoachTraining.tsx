import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  BrainCircuit,
  Check,
  Clock3,
  ExternalLink,
  Globe2,
  GraduationCap,
  Handshake,
  Hotel,
  Laptop,
  MapPin,
  Plane,
  ShieldCheck,
  Users,
} from "lucide-react";

const fadeInUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.55 } },
};

const fiveMonthCurriculum = [
  {
    month: "01",
    title: "Foundations of ESL Coaching",
    titleEs: "Fundamentos del acompañamiento en ESL",
    detail: "Communicative English teaching, learner needs, lesson planning, and the LIOTA language-learning system.",
    detailEs: "Enseñanza comunicativa del inglés, necesidades del estudiante, planeación de clases y el sistema de aprendizaje de idiomas de LIOTA.",
    tone: "from-red-500 to-rose-600",
  },
  {
    month: "02",
    title: "Technology-Enabled Learning",
    titleEs: "Aprendizaje apoyado en la tecnología",
    detail: "AI learning tools, digital classroom workflows, safe technology use, and learning-progress analysis.",
    detailEs: "Herramientas de aprendizaje con IA, procesos digitales en el aula, uso seguro de la tecnología y análisis del avance en el aprendizaje.",
    tone: "from-violet-500 to-indigo-600",
  },
  {
    month: "03",
    title: "STEAM Facilitation",
    titleEs: "Facilitación de actividades STEAM",
    detail: "Hands-on science, coding, design thinking, robotics, and project-based learning through the UOIA framework.",
    detailEs: "Ciencia práctica, programación, pensamiento de diseño, robótica y aprendizaje basado en proyectos con el enfoque de UOIA.",
    tone: "from-cyan-500 to-blue-600",
  },
  {
    month: "04",
    title: "Practice & Mentorship",
    titleEs: "Práctica y mentoría",
    detail: "Guided observation, micro-teaching, feedback cycles, group facilitation, and professional communication.",
    detailEs: "Observación guiada, microenseñanza, ciclos de retroalimentación, facilitación de grupos y comunicación profesional.",
    tone: "from-emerald-500 to-teal-600",
  },
  {
    month: "05",
    title: "Portfolio & Residency Readiness",
    titleEs: "Portafolio y preparación para la residencia",
    detail: "Build a coach portfolio, complete final projects, prepare travel documents, and confirm all program obligations.",
    detailEs: "Desarrolla tu portafolio como coach, completa los proyectos finales, prepara tus documentos de viaje y confirma todas las obligaciones del programa.",
    tone: "from-amber-500 to-orange-600",
  },
];

const residencyDetails = [
  { icon: Hotel, title: "Room & board included", titleEs: "Hospedaje y alimentos incluidos", text: "Campus accommodation and meals during the one-month approved residency are included in the program package.", textEs: "El paquete del programa incluye hospedaje en el campus y alimentos durante la residencia autorizada de un mes." },
  { icon: Plane, title: "Flights are participant-arranged", titleEs: "Cada participante organiza sus vuelos", text: "Participants book and pay for their own round-trip flight to the Denver campus.", textEs: "Cada participante reserva y paga su propio vuelo de ida y vuelta al campus de Denver." },
  { icon: GraduationCap, title: "Applied coach experience", titleEs: "Experiencia práctica como coach", text: "Take part in supervised language and STEAM learning activities, professional observation, and cultural immersion.", textEs: "Participa en actividades supervisadas de aprendizaje de idiomas y STEAM, observación profesional e inmersión cultural." },
  { icon: Globe2, title: "Denver placement", titleEs: "Asignación de residencia en Denver", text: "Residency placement is coordinated by the program team after eligibility, travel, and payment requirements are completed.", textEs: "El equipo del programa coordina la asignación de residencia una vez cumplidos los requisitos de elegibilidad, viaje y pago." },
];

const conductStandards = [
  { en: "Attend daily program work and all required meetings. The standard training day is 8:00 AM–3:30 PM.", es: "Asiste a las actividades diarias del programa y a todas las reuniones obligatorias. El horario habitual de formación es de 8:00 AM–3:30 PM." },
  { en: "Protect student privacy and keep all student information confidential.", es: "Protege la privacidad de los estudiantes y mantén la confidencialidad de toda su información." },
  { en: "Communicate professionally with learners, teachers, staff, families, and peers at all times.", es: "Comunícate siempre de manera profesional con estudiantes, docentes, personal, familias y compañeros." },
  { en: "Respect all personal-boundary, safety, and campus conduct requirements.", es: "Respeta todos los lineamientos sobre límites personales, seguridad y conducta en el campus." },
  { en: "Treat program equipment responsibly; participants are responsible for damage caused by misuse or negligence.", es: "Utiliza responsablemente el equipo del programa; cada participante es responsable de los daños causados por uso indebido o negligencia." },
];

export default function CoachTraining() {
  const { language } = useLanguage();
  const isSpanish = language === "es";

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <NavBar />

      <section className="relative overflow-hidden bg-[#071a33] pt-32 pb-20 lg:pt-40 lg:pb-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_15%,rgba(239,68,68,0.28),transparent_28%),radial-gradient(circle_at_12%_82%,rgba(13,148,136,0.25),transparent_32%)]" />
        <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "38px 38px" }} />
        <div className="container relative z-10">
          <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr]">
            <motion.div initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.11 } } }}>
              <motion.div variants={fadeInUp} className="mb-7 inline-flex flex-wrap items-center gap-2 rounded-full border border-red-300/30 bg-red-500/15 px-4 py-2 text-sm font-bold text-red-100">
                <Handshake className="h-4 w-4" />
                UOIA × LIOTA Global Intensive
                <span className="h-1 w-1 rounded-full bg-red-200" />
                {isSpanish ? "Formación de coaches de ESL y STEAM" : "ESL & STEAM Coach Training"}
              </motion.div>
              <motion.div variants={fadeInUp} className="mb-6 flex flex-wrap items-center gap-3 text-sm">
                <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-500 font-black text-white">U</span>
                  <span className="font-bold text-white">Universal One Academy</span>
                </div>
                <span className="text-xl text-white/40">×</span>
                <a className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 transition hover:bg-white/15" href="https://languageinstituteoftheamericas.com" target="_blank" rel="noopener noreferrer">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-red-600 font-black text-white">L</span>
                  <span className="font-bold text-white">LIOTA Institute</span>
                  <ExternalLink className="h-3.5 w-3.5 text-white/50" />
                </a>
              </motion.div>
              <motion.h1 variants={fadeInUp} className="max-w-3xl text-5xl font-black leading-[0.98] tracking-tight text-white sm:text-6xl lg:text-7xl">
                {isSpanish ? "Fórmate como coach donde " : "Train to coach where "}
                <span className="bg-gradient-to-r from-red-300 via-orange-200 to-amber-200 bg-clip-text text-transparent">{isSpanish ? "el idioma se encuentra con la tecnología." : "language meets technology."}</span>
              </motion.h1>
              <motion.p variants={fadeInUp} className="mt-7 max-w-2xl text-lg leading-relaxed text-slate-200 lg:text-xl">
                {isSpanish ? "Un programa internacional de seis meses para estudiantes que aspiran a ser coaches: cinco meses de formación en ESL y STEAM en Mérida, seguidos de una residencia supervisada de un mes en el campus de Denver, sujeta al cumplimiento de los requisitos de elegibilidad." : "A six-month international pathway for aspiring student coaches: five months of ESL and STEAM training in Mérida, followed by an eligible one-month supervised residency at the Denver campus."}
              </motion.p>
              <motion.p variants={fadeInUp} className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                {isSpanish ? "Este es un programa de formación de coaches e inmersión cultural, no un programa Au Pair ni de colocación laboral. Está diseñado para futuros educadores y mentores que buscan una base práctica en el aprendizaje de idiomas, las herramientas de IA y la facilitación de actividades STEAM." : "This is a coach-development and cultural-immersion program, not an Au Pair or employment placement. It is built for future educators and mentors who want a practical foundation in language learning, AI tools, and STEAM facilitation."}
              </motion.p>
              <motion.div variants={fadeInUp} className="mt-9 flex flex-wrap gap-4">
                <Button asChild size="lg" className="bg-gradient-to-r from-red-500 to-[#c1121f] px-6 font-bold text-white shadow-lg shadow-red-950/30 hover:from-red-600 hover:to-[#9d0208]">
                  <a href="/apply">{isSpanish ? "Solicita admisión a la formación de coaches" : "Apply for Coach Training"} <ArrowRight className="ml-2 h-5 w-5" /></a>
                </Button>
                <Button asChild size="lg" className="border border-white/25 bg-white/10 px-6 font-bold text-white hover:bg-white/20">
                  <a href="#how-it-works">{isSpanish ? "Conoce el programa de seis meses" : "Explore the six-month path"}</a>
                </Button>
              </motion.div>
              <motion.div variants={fadeInUp} className="mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ["5", "months in Mérida", "meses en Mérida"],
                  ["1", "month U.S. residency", "mes de residencia en EE. UU."],
                  ["Denver", "U.S. campus", "campus en EE. UU."],
                  ["ESL + STEAM", "coach focus", "enfoque de formación de coaches"],
                ].map(([value, label, labelEs]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm">
                    <div className="text-xl font-black text-amber-200">{value}</div>
                    <div className="mt-1 text-xs font-semibold uppercase tracking-wide text-white/55">{isSpanish ? labelEs : label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1, transition: { duration: 0.7, delay: 0.15 } }} className="relative mx-auto w-full max-w-xl">
              <div className="absolute -inset-5 rounded-[2.25rem] bg-gradient-to-br from-red-500/30 via-amber-300/10 to-teal-400/20 blur-2xl" />
              <img src="/manus-storage/liota_steam_coach_3ce29295.png" alt={isSpanish ? "Imagen del programa de formación de coaches STEAM de LIOTA" : "LIOTA STEAM Coach Training program artwork"} className="relative aspect-[4/5] w-full rounded-[2rem] border border-white/20 object-cover object-center shadow-2xl" />
              <div className="absolute -bottom-5 -left-4 max-w-[18rem] rounded-2xl border border-white/20 bg-white p-4 shadow-xl sm:-left-7">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700"><BrainCircuit className="h-5 w-5" /></div>
                  <div>
                    <div className="text-sm font-black text-slate-900">{isSpanish ? "Desarrolla tu portafolio como coach" : "Build a coach portfolio"}</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{isSpanish ? "Documenta el diseño de tus clases, tu práctica supervisada y tus proyectos STEAM antes de la asignación de residencia." : "Document your lesson design, supervised practice, and STEAM projects before residency placement."}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-100 bg-white py-8">
        <div className="container grid gap-5 md:grid-cols-3">
          {[
            { icon: BookOpen, title: "Language teaching craft", titleEs: "El arte de enseñar idiomas", text: "LIOTA communicative methodology, tutoring practice, and language-learning resources.", textEs: "Metodología comunicativa de LIOTA, práctica de tutoría y recursos para el aprendizaje de idiomas." },
            { icon: Laptop, title: "Applied STEAM learning", titleEs: "Aprendizaje práctico de STEAM", text: "AI tools, coding, robotics, project design, and technology-enabled classroom routines.", textEs: "Herramientas de IA, programación, robótica, diseño de proyectos y rutinas de aula apoyadas en la tecnología." },
            { icon: Users, title: "Mentored professional growth", titleEs: "Desarrollo profesional con mentoría", text: "Observation, reflection, coaching feedback, and a portfolio designed for next-step opportunities.", textEs: "Observación, reflexión, retroalimentación de mentoría y un portafolio diseñado para futuras oportunidades." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex gap-4 px-1">
                <div className="mt-0.5 rounded-xl bg-slate-900 p-2.5 text-white"><Icon className="h-5 w-5" /></div>
                <div>
                  <h2 className="font-black text-slate-900">{isSpanish ? item.titleEs : item.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">{isSpanish ? item.textEs : item.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 bg-slate-50 py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.18em] text-red-600"><Clock3 className="h-4 w-4" /> {isSpanish ? "El recorrido del programa" : "The program journey"}</div>
            <h2 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">{isSpanish ? "Cinco meses de preparación. " : "Five months of preparation. "}<span className="text-red-600">{isSpanish ? "Un mes de práctica inmersiva." : "One month of immersive practice."}</span></h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">{isSpanish ? "Los primeros cinco meses se realizan en Mérida. Aquí desarrollarás las habilidades, los hábitos y el portafolio, y cumplirás los requisitos de elegibilidad necesarios antes de que se pueda programar una residencia en el campus de EE. UU." : "Your first five months are based in Mérida. This is where you build the skills, habits, portfolio, and eligibility required before a U.S. campus residency can be scheduled."}</p>
          </div>

          <div className="relative mx-auto mt-14 max-w-6xl">
            <div className="absolute left-7 top-12 hidden h-[calc(100%-5rem)] w-px bg-gradient-to-b from-red-300 via-teal-300 to-amber-300 lg:block" />
            <div className="grid gap-5 lg:grid-cols-5">
              {fiveMonthCurriculum.map((item) => (
                <motion.article key={item.month} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className={`mb-8 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${item.tone} font-black text-white shadow-lg`}>
                    {item.month}
                  </div>
                  <h3 className="text-lg font-black leading-tight text-slate-900">{isSpanish ? item.titleEs : item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">{isSpanish ? item.detailEs : item.detail}</p>
                  <div className="mt-6 flex items-center gap-2 text-xs font-bold text-teal-700"><BadgeCheck className="h-4 w-4" /> {isSpanish ? "Etapa de estudio en Mérida" : "Mérida study phase"}</div>
                </motion.article>
              ))}
            </div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-8 overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#c1121f] via-red-600 to-orange-500 p-[1px] shadow-xl">
              <div className="grid gap-7 rounded-[calc(2rem-1px)] bg-[#081a31] p-7 text-white md:grid-cols-[auto_1fr_auto] md:items-center lg:p-9">
                <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/10 text-amber-200"><Plane className="h-8 w-8" /></div>
                <div>
                  <div className="text-sm font-bold uppercase tracking-[0.16em] text-red-200">{isSpanish ? "Mes 06 · Residencia en EE. UU. sujeta a elegibilidad" : "Month 06 · Eligible U.S. residency"}</div>
                  <h3 className="mt-1 text-2xl font-black">Denver, Colorado</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">{isSpanish ? "Completa una residencia autorizada de un mes en el campus, con práctica de acompañamiento en ESL y STEAM, observación supervisada, inmersión cultural y trabajo final de portafolio." : "Complete a one-month approved campus residency with applied ESL and STEAM coaching, supervised observation, cultural immersion, and final portfolio work."}</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 text-center">
                  <div className="text-xs font-bold uppercase tracking-wide text-white/55">{isSpanish ? "Requisito para la asignación" : "Placement gate"}</div>
                  <div className="mt-1 text-sm font-black text-amber-200">{isSpanish ? "Primero se confirma la elegibilidad" : "Eligibility confirmed first"}</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="bg-white py-24">
        <div className="container grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.16em] text-teal-700"><MapPin className="h-4 w-4" /> {isSpanish ? "La residencia en EE. UU." : "The U.S. residency"}</div>
            <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-950">{isSpanish ? "Tú organizas el vuelo. Nosotros nos encargamos de la estancia en el campus." : "You arrange the flight. We take care of the campus stay."}</h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">{isSpanish ? "La residencia busca hacer más accesible una experiencia de aprendizaje supervisada en EE. UU.: el hospedaje y los alimentos están incluidos durante la estancia autorizada en el campus, mientras que cada participante es responsable de organizar su viaje y cubrir el costo de sus vuelos." : "The residency is designed to make a supervised U.S. learning experience more accessible: room and board are included during the approved campus stay, while participants remain responsible for travel arrangements and flight costs."}</p>
            <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950">
              <strong>{isSpanish ? "Importante:" : "Important:"}</strong>{" "}{isSpanish ? "Las fechas de residencia en EE. UU. no están garantizadas al inscribirse. Se programan después de que el participante haya cumplido los requisitos académicos, de conducta, de pago y de documentación de viaje del programa." : "U.S. residency dates are not guaranteed at enrollment. They are scheduled after the participant has met the program’s academic, conduct, payment, and travel-document requirements."}
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {residencyDetails.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="rounded-3xl border border-slate-200 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-red-50 text-red-700"><Icon className="h-5 w-5" /></div>
                  <h3 className="mt-5 font-black text-slate-900">{isSpanish ? item.titleEs : item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{isSpanish ? item.textEs : item.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#0d223f] py-24 text-white">
        <div className="container grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-4 py-2 text-sm font-bold text-amber-100"><ShieldCheck className="h-4 w-4" /> {isSpanish ? "Elegibilidad para la residencia" : "Residency eligibility"}</div>
            <h2 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl">{isSpanish ? "Requisitos claros antes de confirmar una estancia en el campus." : "Clear requirements before a campus stay is confirmed."}</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-200">{isSpanish ? "Este programa está estructurado en torno a la preparación del participante. La etapa de cinco meses en Mérida debe completarse satisfactoriamente antes de que el equipo de residencias pueda confirmar una asignación." : "This program is intentionally structured around readiness. The five-month Mérida phase must be completed in good standing before the residency team can confirm a placement."}</p>
          </div>
          <div className="rounded-[2rem] border border-white/15 bg-white/5 p-7 backdrop-blur-sm sm:p-8">
            <ol className="space-y-5">
              {[
                ["01", "Keep all five monthly program payments current", "Participants must make each of the five Mexico-phase payments on time to remain eligible for a residency placement.", "Mantén al corriente los cinco pagos mensuales del programa", "Cada participante debe realizar a tiempo los cinco pagos de la etapa en México para conservar su elegibilidad para una asignación de residencia."],
                ["02", "Complete the coach-training milestones", "Meet attendance, participation, conduct, and portfolio expectations during the Mérida study phase.", "Completa las metas de formación de coaches", "Cumple las expectativas de asistencia, participación, conducta y portafolio durante la etapa de estudio en Mérida."],
                ["03", "Secure appropriate U.S. travel authorization", "Each participant is independently responsible for confirming and obtaining the visa, ESTA, or other authorization that applies to their exact travel and study activities.", "Obtén la autorización adecuada para viajar a EE. UU.", "Cada participante es responsable de confirmar y obtener por su cuenta la visa, ESTA u otra autorización que corresponda a sus actividades específicas de viaje y estudio."],
                ["04", "Submit travel and health documents on time", "Provide the required passport, insurance, emergency, and flight-arrival documents before the program’s residency deadline.", "Entrega a tiempo los documentos de viaje y salud", "Entrega la documentación requerida de pasaporte, seguro, emergencias y llegada del vuelo antes de la fecha límite de residencia del programa."],
              ].map(([number, title, description, titleEs, descriptionEs]) => (
                <li key={number} className="flex gap-4">
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-red-500 font-black text-white">{number}</span>
                  <div><h3 className="font-black text-white">{isSpanish ? titleEs : title}</h3><p className="mt-1 text-sm leading-relaxed text-white/65">{isSpanish ? descriptionEs : description}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-24">
        <div className="container grid gap-10 lg:grid-cols-2 lg:items-start">
          <div className="rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-slate-200 sm:p-10">
            <div className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.16em] text-red-600"><ShieldCheck className="h-4 w-4" /> {isSpanish ? "Estándares profesionales" : "Professional standards"}</div>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950">{isSpanish ? "Cómo formamos estudiantes responsables para ser coaches." : "How we prepare responsible student coaches."}</h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">{isSpanish ? "La formación de coaches combina el desarrollo de habilidades con los hábitos profesionales necesarios para acompañar a los estudiantes de forma segura y respetuosa. Estos estándares se aplican en Mérida y durante cualquier residencia autorizada en el campus." : "Coach training combines skill-building with the professional habits required to serve learners safely and respectfully. These standards apply in Mérida and during any approved campus residency."}</p>
            <ul className="mt-7 space-y-4">
              {conductStandards.map((standard) => (
                <li key={standard.en} className="flex gap-3 text-sm leading-relaxed text-slate-700"><Check className="mt-0.5 h-5 w-5 flex-none text-teal-600" />{isSpanish ? standard.es : standard.en}</li>
              ))}
            </ul>
          </div>
          <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-600 via-teal-700 to-[#073b4c] p-8 text-white shadow-xl sm:p-10">
            <div className="flex items-center justify-between gap-4">
              <div><div className="text-sm font-bold uppercase tracking-[0.15em] text-teal-100">{isSpanish ? "Recursos de LIOTA Institute" : "LIOTA Institute resources"}</div><h2 className="mt-2 text-3xl font-black">{isSpanish ? "Sigue aprendiendo después de la formación." : "Keep learning after training."}</h2></div>
              <BookOpen className="h-12 w-12 text-amber-200" />
            </div>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80">{isSpanish ? "LIOTA Institute es el centro de recursos académicos con cuadernos de trabajo profesionales, ejercicios de fluidez en inglés, guías de gramática y materiales para el aprendizaje de idiomas que complementan el programa de formación." : "LIOTA Institute is the academic resource hub for professional workbooks, English fluency drills, grammar guides, and language-learning materials that complement the training pathway."}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild className="bg-white font-bold text-teal-800 hover:bg-teal-50"><a href="https://liota.institute" target="_blank" rel="noopener noreferrer">{isSpanish ? "Explora LIOTA Institute" : "Explore LIOTA Institute"} <ExternalLink className="ml-2 h-4 w-4" /></a></Button>
              <Button asChild className="border border-white/25 bg-white/10 font-bold text-white hover:bg-white/20"><a href="https://languageinstituteoftheamericas.com/books" target="_blank" rel="noopener noreferrer">{isSpanish ? "Libros y materiales de idiomas" : "Language books & materials"}</a></Button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-24">
        <div className="container">
          <div className="rounded-[2.25rem] bg-gradient-to-br from-red-600 via-[#c1121f] to-[#700b18] px-7 py-12 text-center text-white shadow-2xl sm:px-12 sm:py-16">
            <div className="mx-auto max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-bold"><GraduationCap className="h-4 w-4" /> {isSpanish ? "Inicia tu formación internacional como coach" : "Start your international coach pathway"}</div>
              <h2 className="text-4xl font-black tracking-tight sm:text-5xl">{isSpanish ? "¿Listo para acompañar el aprendizaje con confianza, creatividad y atención?" : "Ready to coach with confidence, creativity, and care?"}</h2>
              <p className="mt-5 text-lg leading-relaxed text-red-100">{isSpanish ? "Habla con el equipo de admisiones sobre el próximo grupo, tu plan de formación de cinco meses y el proceso de preparación para la residencia." : "Talk with Admissions about the next cohort, your five-month training plan, and the residency-readiness process."}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" className="bg-white px-6 font-bold text-red-700 hover:bg-red-50"><a href="/apply">{isSpanish ? "Inicia tu solicitud" : "Start an application"} <ArrowRight className="ml-2 h-5 w-5" /></a></Button>
                <Button asChild size="lg" className="border border-white/30 bg-white/10 px-6 font-bold text-white hover:bg-white/20"><a href="/schedule-visit">{isSpanish ? "Agenda una visita con admisiones" : "Schedule an Admissions visit"}</a></Button>
              </div>
              <p className="mt-7 text-xs leading-relaxed text-red-100/80">{isSpanish ? "Nota sobre viajes: la elegibilidad migratoria se determina de manera individual. No compres vuelos ni des por hecho que una categoría de visa es adecuada hasta confirmar la autorización correspondiente con la Embajada o el Consulado de EE. UU. competente. La aprobación de una visa o ESTA no garantiza el ingreso en el puerto de entrada de EE. UU." : "Travel note: immigration eligibility is individualized. Do not buy flights or rely on a particular visa category until you have confirmed the appropriate authorization with the relevant U.S. Embassy or Consulate. A visa or ESTA approval does not guarantee admission at the U.S. port of entry."}</p>
              <a href="https://travel.state.gov/content/travel/en/us-visas.html" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-white underline underline-offset-4 hover:text-red-100">{isSpanish ? "Consulta la orientación oficial sobre visas de EE. UU." : "Review official U.S. visa guidance"} <ExternalLink className="h-3 w-3" /></a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
