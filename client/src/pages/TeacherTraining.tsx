import { Link } from "wouter";
import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  CreditCard,
  ExternalLink,
  Globe2,
  GraduationCap,
  Laptop,
  Languages,
  MapPin,
  Monitor,
  School,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  TEACHER_TRAINING_ADD_ONS,
  TEACHER_TRAINING_POLICIES,
  TEACHER_TRAINING_PROGRAMS,
  formatUsd,
} from "@shared/teacherTrainingCatalog";

const IMG_HERO = "/manus-storage/public/async-images/Cr4oNDFAUScgGP7uEB5ZmI/image-1.webp";
const IMG_STEAM = "/manus-storage/public/async-images/Cr4oNDFAUScgGP7uEB5ZmI/image-2.webp";
const IMG_ONLINE = "/manus-storage/public/async-images/Cr4oNDFAUScgGP7uEB5ZmI/image-3.webp";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700";
const fadeInUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.55 } },
};

const strands = [
  {
    icon: Languages,
    tone: "bg-[#eaf1df] text-emerald-800",
    title: { en: "ESL Teacher Training", es: "Formación docente en ESL" },
    text: {
      en: "Communicative English teaching for children and adults: language awareness, lesson design, assessment, error correction and classroom management.",
      es: "Enseñanza comunicativa del inglés para niños y adultos: conciencia lingüística, diseño de clases, evaluación, corrección de errores y manejo del aula.",
    },
    bullets: [
      { en: "Communicative method & task-based lessons", es: "Método comunicativo y clases basadas en tareas" },
      { en: "Young learners and adult learners", es: "Aprendices infantiles y adultos" },
      { en: "Live teaching practice with feedback", es: "Práctica de enseñanza en vivo con retroalimentación" },
    ],
  },
  {
    icon: Bot,
    tone: "bg-[#f6efe0] text-[#8a6420]",
    image: IMG_STEAM,
    title: { en: "STEAM for the Classroom", es: "STEAM para el aula" },
    text: {
      en: "Project-based learning, design thinking, coding and robotics. Leave able to run a makerspace lesson that connects science, technology, art and math.",
      es: "Aprendizaje basado en proyectos, pensamiento de diseño, programación y robótica. Sal preparado para guiar una clase de makerspace que conecte ciencia, tecnología, arte y matemáticas.",
    },
    bullets: [
      { en: "PBL & design-thinking cycles", es: "Ciclos de PBL y pensamiento de diseño" },
      { en: "Scratch, micro:bit and simple robotics", es: "Scratch, micro:bit y robótica sencilla" },
      { en: "Assessment of hands-on projects", es: "Evaluación de proyectos prácticos" },
    ],
  },
  {
    icon: Sparkles,
    tone: "bg-emerald-50 text-emerald-800",
    image: IMG_ONLINE,
    title: { en: "AI Tools for Teachers", es: "Herramientas de IA para docentes" },
    text: {
      en: "Practical, responsible use of generative AI: faster lesson planning, differentiated materials, rubrics, feedback and student AI-literacy activities.",
      es: "Uso práctico y responsable de la IA generativa: planeación más ágil, materiales diferenciados, rúbricas, retroalimentación y actividades de alfabetización en IA para estudiantes.",
    },
    bullets: [
      { en: "Prompt design for teachers", es: "Diseño de prompts para docentes" },
      { en: "AI literacy, ethics & data privacy", es: "Alfabetización, ética y privacidad de datos en IA" },
      { en: "Build your own AI classroom toolkit", es: "Crea tu propia caja de herramientas de IA" },
    ],
  },
];

const audienceCards = [
  {
    icon: GraduationCap,
    title: { en: "International Teacher", es: "Docente internacional" },
    text: { en: "Train live in Mérida with cohort teachers from around the world, for 6 weeks up to 6 months.", es: "Fórmate en vivo en Mérida con docentes de todo el mundo, de 6 semanas a 6 meses." },
    href: "#programs",
    chips: [
      { en: "Live onsite in Mérida", es: "Presencial en Mérida", href: "#programs" },
      { en: "Housing options", es: "Opciones de vivienda", href: "#add-ons" },
      { en: "Visa & stay", es: "Visa y estancia", href: "#visa" },
    ],
  },
  {
    icon: Laptop,
    title: { en: "Online Educator", es: "Docente en línea" },
    text: { en: "Join the same trainers from home through live virtual classes on Mexico–US Central time.", es: "Asiste con los mismos formadores desde tu casa, en clases virtuales en vivo con horario México–EE. UU. Central." },
    href: "#programs",
    chips: [
      { en: "Live virtual classes", es: "Clases virtuales en vivo", href: "#schedule" },
      { en: "Recorded replays", es: "Repeticiones grabadas", href: "#faq" },
      { en: "Tech requirements", es: "Requisitos técnicos", href: "#faq" },
    ],
  },
  {
    icon: School,
    title: { en: "U.S. School or District Leader", es: "Líder escolar o de distrito de EE. UU." },
    text: { en: "Send a team of 3+ teachers for professional development with group pricing and a shared USD invoice.", es: "Envía a un equipo de 3 o más docentes con precio grupal y una factura en USD compartida." },
    href: "#groups",
    chips: [
      { en: "Group pricing", es: "Precio grupal", href: "#groups" },
      { en: "Custom cohorts", es: "Grupos a medida", href: "#groups" },
      { en: "Contact Admissions", es: "Contacta a Admisiones", href: "/contact" },
    ],
  },
];

const partnerBenefits = [
  { en: "Give every teacher a working classroom routine for STEAM, ESL and AI", es: "Dale a cada docente una rutina de aula funcional en STEAM, ESL e IA" },
  { en: "Raise student outcomes through differentiated, AI-assisted planning", es: "Mejora los resultados de los estudiantes con planeación diferenciada asistida por IA" },
  { en: "Build teacher confidence and retention with mentored practice", es: "Fortalece la confianza y retención docente con práctica acompañada" },
  { en: "Bring bilingual and global perspectives back to your classrooms", es: "Lleva perspectivas bilingües y globales de regreso a tus aulas" },
  { en: "Pay in USD from the U.S. or abroad, with one clear invoice", es: "Paga en USD desde EE. UU. o el extranjero, con una factura clara" },
];

const schedule = {
  onsite: [
    { time: "8:30 – 10:00", en: "Morning workshop (ESL, STEAM or AI)", es: "Taller de la mañana (ESL, STEAM o IA)" },
    { time: "10:00 – 10:20", en: "Break & courtyard chat", es: "Receso y conversación en el patio" },
    { time: "10:20 – 12:30", en: "Applied practice & team planning", es: "Práctica aplicada y planeación en equipo" },
    { time: "1:30 – 3:00", en: "Practicum in UOIA classrooms (3- and 6-month plans)", es: "Práctica en aulas de UOIA (planes de 3 y 6 meses)" },
  ],
  online: [
    { time: "Mon & Wed", en: "7:00 – 9:00 PM · Live workshop (Central time)", es: "7:00 – 9:00 PM · Taller en vivo (hora del Centro)" },
    { time: "Saturday", en: "9:00 AM – 1:00 PM · Live practice lab", es: "9:00 AM – 1:00 PM · Laboratorio de práctica en vivo" },
    { time: "Flexible", en: "2 hours of guided asynchronous tasks per week", es: "2 horas de tareas guiadas asincrónicas por semana" },
  ],
};

const faq = [
  {
    q: { en: "Which currencies do you accept?", es: "¿Qué monedas aceptan?" },
    a: {
      en: "All program fees are quoted and charged in U.S. dollars (USD). Payments are made from the United States or from outside Mexico by international credit or debit card, or by USD bank transfer (ACH or international wire) directly to UOIA in Mérida, Yucatán.",
      es: "Todas las cuotas se cotizan y se cobran en dólares estadounidenses (USD). Los pagos se realizan desde EE. UU. o desde fuera de México con tarjeta de crédito o débito internacional, o por transferencia bancaria en USD (ACH o transferencia internacional) directamente a UOIA en Mérida, Yucatán.",
    },
  },
  {
    q: { en: "How do I reserve a seat?", es: "¿Cómo reservo un lugar?" },
    a: {
      en: `A ${formatUsd(TEACHER_TRAINING_POLICIES.depositUsd)} USD deposit reserves your seat and is applied to tuition. Pay the balance in full or split it into two equal installments. Admissions sends your secure payment link after your application is reviewed.`,
      es: `Un depósito de ${formatUsd(TEACHER_TRAINING_POLICIES.depositUsd)} USD reserva tu lugar y se aplica a la colegiatura. Paga el saldo completo o en dos pagos iguales. Admisiones te envía el enlace de pago seguro después de revisar tu solicitud.`,
    },
  },
  {
    q: { en: "Do I need a visa to study in Mérida?", es: "¿Necesito visa para estudiar en Mérida?" },
    a: {
      en: "Entry rules depend on your nationality. Many visitors, including U.S. citizens, enter Mexico as visitors with an FMM permit valid for up to 180 days, which covers our longest 6-month program. Others may need a Mexican visitor visa. You are responsible for confirming your own eligibility with the Mexican consulate before you book travel. UOIA does not sponsor visas.",
      es: "Las reglas de entrada dependen de tu nacionalidad. Muchos visitantes, incluidos los ciudadanos de EE. UU., entran a México como visitantes con un permiso FMM de hasta 180 días, suficiente para nuestro programa más largo de 6 meses. Otros pueden necesitar visa de visitante mexicana. Tú eres responsable de confirmar tu elegibilidad con el consulado mexicano antes de reservar viaje. UOIA no patrocina visas.",
    },
  },
  {
    q: { en: "Is the online option fully live?", es: "¿La opción en línea es totalmente en vivo?" },
    a: {
      en: "Yes. The online plan runs as live virtual classes with a trainer, plus a small amount of guided work you complete on your own schedule. Replays are available for 60 days. You need a laptop, a stable internet connection and a headset with a microphone.",
      es: "Sí. El plan en línea se imparte en clases virtuales en vivo con un formador, más una pequeña cantidad de trabajo guiado que realizas a tu propio ritmo. Las repeticiones están disponibles por 60 días. Necesitas una laptop, internet estable y audífonos con micrófono.",
    },
  },
  {
    q: { en: "What certificate do I receive?", es: "¿Qué certificado recibo?" },
    a: {
      en: "Graduates receive a UOIA Certificate of Completion listing program hours and skills covered. This is a professional-development certificate; it is not an externally accredited TEFL, TESOL or CELTA credential.",
      es: "Los egresados reciben un Certificado de Terminación de UOIA con las horas del programa y las habilidades cubiertas. Es un certificado de desarrollo profesional; no es una credencial TEFL, TESOL o CELTA acreditada por un organismo externo.",
    },
  },
  {
    q: { en: "Do you teach in English or Spanish?", es: "¿Las clases son en inglés o en español?" },
    a: {
      en: "Instruction is mainly in English, with bilingual support and key materials available in Spanish. The optional Spanish for Teachers add-on helps you use Spanish in your own classroom.",
      es: "La instrucción es principalmente en inglés, con apoyo bilingüe y materiales clave en español. El complemento opcional Español para docentes te ayuda a usar el español en tu propia aula.",
    },
  },
];

function PriceDisclosure({ label, sublabel, amount, note, id }: { label: string; sublabel: string; amount: number; note: string; id: string }) {
  return (
    <details id={id} data-tt-price={id} className="group rounded-2xl border border-emerald-900/15 bg-[#fcfbf6] text-emerald-950">
      <summary className={`flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold ${focus}`}>
        <span>
          {label}
          <span className="mt-1 block text-xs font-normal text-emerald-800">{sublabel}</span>
        </span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-emerald-900/10 px-4 pb-4 pt-4">
        <p className="text-2xl font-black">{formatUsd(amount)} USD</p>
        <p className="mt-2 text-xs leading-6 text-emerald-950/75">{note}</p>
      </div>
    </details>
  );
}

export default function TeacherTraining() {
  const { language } = useLanguage();
  const t = (value: { en: string; es: string }) => value[language];

  return (
    <div className="min-h-screen bg-[#f8f5ec] text-emerald-950">
      <NavBar />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-emerald-900/10 pt-28 pb-16 lg:pt-36 lg:pb-24">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(16,185,129,0.16),transparent_34%),radial-gradient(circle_at_6%_92%,rgba(173,129,45,0.14),transparent_32%)]" />
        <div className="container relative z-10 grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.1 } } }}>
            <motion.div variants={fadeInUp} className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-800/20 bg-white px-4 py-2 text-sm font-bold text-emerald-800">
              <GraduationCap className="h-4 w-4" />
              {t({ en: "UOIA Teacher Training Institute", es: "Instituto de Formación Docente UOIA" })}
              <span className="h-1 w-1 rounded-full bg-emerald-700" />
              Mérida, México
            </motion.div>
            <motion.h1 variants={fadeInUp} className="mt-7 text-5xl font-black leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
              {t({ en: "Future-Ready. ", es: "Docentes listos para el futuro. " })}
              <span className="text-emerald-700">{t({ en: "World-Ready.", es: "Aulas listas para el mundo." })}</span>
            </motion.h1>
            <motion.p variants={fadeInUp} className="mt-7 max-w-2xl text-lg leading-relaxed text-emerald-950/80 lg:text-xl">
              {t({
                en: "Live teacher training in STEAM, ESL and AI tools — onsite in sunny Mérida, Yucatán, or online. Programs run 6 weeks, 3 months or 6 months, and every fee is paid in USD from the U.S. or abroad.",
                es: "Formación docente en vivo en STEAM, ESL y herramientas de IA — presencial en la soleada Mérida, Yucatán, o en línea. Programas de 6 semanas, 3 meses o 6 meses, y todas las cuotas se pagan en USD desde EE. UU. o el extranjero.",
              })}
            </motion.p>
            <motion.div variants={fadeInUp} className="mt-9 flex flex-wrap gap-4">
              <Button asChild size="lg" className="bg-emerald-800 px-6 font-bold text-white hover:bg-emerald-900">
                <a href="#programs">
                  {t({ en: "Explore programs & tuition", es: "Ver programas y cuotas" })} <ArrowRight className="ml-2 h-5 w-5" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-emerald-800/30 bg-white px-6 font-bold text-emerald-900 hover:bg-emerald-50">
                <Link href="/contact">{t({ en: "Talk with Admissions", es: "Habla con Admisiones" })}</Link>
              </Button>
            </motion.div>
            <motion.dl variants={fadeInUp} className="mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["6 · 12 · 24", t({ en: "weeks of training", es: "semanas de formación" })],
                ["3", t({ en: "strands: STEAM, ESL, AI", es: "ejes: STEAM, ESL, IA" })],
                [t({ en: "Live", es: "En vivo" }), t({ en: "onsite & online", es: "presencial y en línea" })],
                ["USD", t({ en: "all fees, paid from abroad", es: "todas las cuotas, desde el extranjero" })],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-emerald-900/10 bg-white p-3 shadow-sm">
                  <dt className="text-lg font-black text-emerald-800">{value}</dt>
                  <dd className="mt-1 text-xs font-semibold uppercase tracking-wide text-emerald-950/60">{label}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1, transition: { duration: 0.7, delay: 0.15 } }} className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2.25rem] bg-gradient-to-br from-emerald-400/30 via-amber-200/20 to-teal-300/20 blur-2xl" />
            <img src={IMG_HERO} alt={t({ en: "International teachers collaborating in a bright Mérida training classroom", es: "Docentes internacionales colaborando en un aula de formación luminosa en Mérida" })} width={1024} height={1280} className="relative aspect-[4/5] w-full rounded-[2rem] border border-white object-cover shadow-2xl" />
            <div className="absolute -bottom-5 -left-4 max-w-[18rem] rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-xl sm:-left-7">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-[#f6efe0] p-2.5 text-[#8a6420]"><MapPin className="h-5 w-5" /></div>
                <div>
                  <p className="text-sm font-black">{t({ en: "Conkal, Mérida, Yucatán", es: "Conkal, Mérida, Yucatán" })}</p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-950/60">{t({ en: "Same time zone as U.S. Central time, 13 km from downtown Mérida.", es: "Mismo horario que la hora del Centro de EE. UU., a 13 km del centro de Mérida." })}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Audience */}
      <section id="get-started" className="scroll-mt-24 bg-white py-20">
        <div className="container">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-800">{t({ en: "Getting started", es: "Cómo comenzar" })}</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{t({ en: "I am a(n)…", es: "Soy…" })}</h2>
          <p className="mt-4 max-w-2xl text-lg text-emerald-950/70">
            {t({ en: "Choose your path and we will tailor the right program, format and payment plan.", es: "Elige tu ruta y te ayudaremos a encontrar el programa, el formato y el plan de pago adecuados." })}
          </p>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {audienceCards.map(card => {
              const Icon = card.icon;
              return (
                <motion.article key={card.title.en} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col rounded-3xl border border-emerald-900/10 bg-[#fcfbf6] p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-800 text-white"><Icon className="h-7 w-7" aria-hidden="true" /></div>
                  <h3 className="mt-6 text-2xl font-black">{t(card.title)}</h3>
                  <p className="mt-3 flex-1 text-sm leading-7 text-emerald-950/75">{t(card.text)}</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {card.chips.map(chip => chip.href.startsWith("/") ? (
                      <Link key={chip.en} href={chip.href} className={`rounded-full border border-emerald-800/20 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 ${focus}`}>{t(chip)}</Link>
                    ) : (
                      <a key={chip.en} href={chip.href} className={`rounded-full border border-emerald-800/20 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 ${focus}`}>{t(chip)}</a>
                    ))}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why train with us */}
      <section className="border-y border-emerald-900/10 bg-[#f8f5ec] py-20">
        <div className="container grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-800">{t({ en: "Why train with UOIA", es: "Por qué formarte con UOIA" })}</p>
            <h2 className="mt-3 text-4xl font-black leading-tight tracking-tight sm:text-5xl">{t({ en: "Teachers leave Mérida ready to teach differently.", es: "Los docentes salen de Mérida listos para enseñar de otra manera." })}</h2>
            <p className="mt-5 text-lg leading-relaxed text-emerald-950/75">
              {t({ en: "We are a working bilingual academy, not a lecture-only training center. You practice in real classrooms with children, with mentors who teach every day.", es: "Somos una academia bilingüe en operación, no un centro de solo conferencias. Practicas en aulas reales con niños y con mentores que dan clase todos los días." })}
            </p>
          </div>
          <ul className="grid gap-4">
            {partnerBenefits.map(item => (
              <li key={item.en} className="flex gap-3 rounded-2xl border border-emerald-900/10 bg-white p-4 text-base leading-relaxed shadow-sm">
                <Check className="mt-0.5 h-5 w-5 flex-none text-emerald-700" aria-hidden="true" />
                <span>{t(item)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Strands */}
      <section className="bg-white py-20">
        <div className="container">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-800">{t({ en: "Three live training strands", es: "Tres ejes de formación en vivo" })}</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{t({ en: "STEAM. ESL. AI tools.", es: "STEAM. ESL. Herramientas de IA." })}</h2>
            <p className="mt-4 text-lg leading-relaxed text-emerald-950/70">{t({ en: "Every program blends the three strands; longer plans go deeper and add leadership.", es: "Todos los programas combinan los tres ejes; los planes más largos profundizan y agregan liderazgo." })}</p>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {strands.map(strand => {
              const Icon = strand.icon;
              return (
                <article key={strand.title.en} className="overflow-hidden rounded-3xl border border-emerald-900/10 bg-[#fcfbf6] shadow-sm">
                  {strand.image ? (
                    <img src={strand.image} alt={t(strand.title)} width={800} height={600} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
                  ) : (
                    <div className="flex aspect-[4/3] w-full items-center justify-center bg-gradient-to-br from-emerald-700 to-[#073b4c]"><Languages className="h-20 w-20 text-white/80" aria-hidden="true" /></div>
                  )}
                  <div className="p-7">
                    <div className={`grid h-11 w-11 place-items-center rounded-xl ${strand.tone}`}><Icon className="h-5 w-5" aria-hidden="true" /></div>
                    <h3 className="mt-4 text-2xl font-black">{t(strand.title)}</h3>
                    <p className="mt-3 text-sm leading-7 text-emerald-950/75">{t(strand.text)}</p>
                    <ul className="mt-5 space-y-2 text-sm">{strand.bullets.map(b => <li key={b.en} className="flex items-start gap-2"><BadgeCheck className="mt-0.5 h-4 w-4 flex-none text-emerald-700" aria-hidden="true" />{t(b)}</li>)}</ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Programs & tuition */}
      <section id="programs" className="scroll-mt-24 border-y border-emerald-900/10 bg-[#f8f5ec] py-20">
        <div className="container">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-800">{t({ en: "Programs & tuition", es: "Programas y cuotas" })}</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{t({ en: "Choose your length of stay.", es: "Elige tu tiempo de formación." })}</h2>
            <p className="mt-4 text-base leading-7 text-emerald-950/75">
              {t({ en: "All fees are in USD and paid from the U.S. or outside Mexico. Click a program option to reveal its price. Six months is our longest program and matches Mexico’s 180-day visitor permit for many nationalities.", es: "Todas las cuotas son en USD y se pagan desde EE. UU. o fuera de México. Haz clic en una opción del programa para mostrar su precio. Seis meses es nuestro programa más largo y coincide con el permiso de visitante de 180 días de México para muchas nacionalidades." })}
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {TEACHER_TRAINING_PROGRAMS.map(program => {
              const onsiteHours = program.weeks * program.liveHoursPerWeek.onsite;
              const onlineHours = program.weeks * program.liveHoursPerWeek.online;
              return (
                <article key={program.id} data-tt-program={program.id} className={`flex flex-col rounded-3xl border bg-white p-7 shadow-sm ${program.badge?.en === "Most popular" ? "border-emerald-700 ring-2 ring-emerald-700/30" : "border-emerald-900/10"}`}>
                  {program.badge && <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-800 px-3 py-1 text-xs font-bold text-white"><Clock3 className="h-3.5 w-3.5" aria-hidden="true" />{t(program.badge)}</span>}
                  <h3 className="text-2xl font-black leading-tight">{t(program.name)}</h3>
                  <p className="mt-2 text-sm leading-6 text-emerald-950/70">{t(program.tagline)}</p>
                  <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-[#f8f5ec] p-3"><p className="font-black text-emerald-800">{program.weeks} {t({ en: "weeks", es: "semanas" })}</p><p className="mt-1 text-emerald-950/60">{t({ en: `${onsiteHours} live hours onsite`, es: `${onsiteHours} h en vivo presencial` })}</p></div>
                    <div className="rounded-xl bg-[#f8f5ec] p-3"><p className="font-black text-emerald-800">{program.weeks} {t({ en: "weeks", es: "semanas" })}</p><p className="mt-1 text-emerald-950/60">{t({ en: `${onlineHours} live hours online`, es: `${onlineHours} h en vivo en línea` })}</p></div>
                  </div>
                  <ul className="mt-5 flex-1 space-y-2 text-sm leading-6">
                    {program.includes.map(item => <li key={item.en} className="flex items-start gap-2"><Check className="mt-1 h-4 w-4 flex-none text-emerald-700" aria-hidden="true" /><span>{t(item)}</span></li>)}
                  </ul>
                  <p className="mt-5 text-xs font-semibold text-emerald-900"><Users className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />{t({ en: "Best for: ", es: "Ideal para: " })}{t(program.bestFor)}</p>
                  <div className="mt-5 space-y-3">
                    <PriceDisclosure
                      id={`${program.id}-onsite`}
                      label={t({ en: "Live onsite in Mérida", es: "Presencial en Mérida" })}
                      sublabel={t({ en: "Click to see price", es: "Haz clic para ver el precio" })}
                      amount={program.onsiteUsd}
                      note={t({ en: "Tuition only. Housing and flights are arranged separately (see add-ons). Paid from the U.S. or abroad, one-time or in two installments.", es: "Solo colegiatura. La vivienda y los vuelos se contratan aparte (ver complementos). Se paga desde EE. UU. o el extranjero, en un solo pago o en dos partes." })}
                    />
                    <PriceDisclosure
                      id={`${program.id}-online`}
                      label={t({ en: "Live online (virtual classroom)", es: "En línea en vivo (aula virtual)" })}
                      sublabel={t({ en: "Click to see price", es: "Haz clic para ver el precio" })}
                      amount={program.onlineUsd}
                      note={t({ en: "Same trainers, live on Mexico–U.S. Central time, with 60-day replays. No travel required.", es: "Mismos formadores, en vivo en horario México–EE. UU. Central, con repeticiones por 60 días. Sin viajar." })}
                    />
                  </div>
                  <Button asChild className="mt-5 h-auto min-h-12 whitespace-normal rounded-xl bg-emerald-800 px-4 py-3 text-white hover:bg-emerald-900">
                    <Link href="/apply">{t({ en: "Apply & reserve a seat", es: "Solicita y reserva tu lugar" })}</Link>
                  </Button>
                </article>
              );
            })}
          </div>

          {/* Add-ons */}
          <div id="add-ons" className="mt-14 scroll-mt-24 rounded-3xl border border-emerald-900/10 bg-white p-7 sm:p-9">
            <div className="max-w-3xl">
              <h3 className="text-2xl font-black sm:text-3xl">{t({ en: "Optional add-ons (onsite)", es: "Complementos opcionales (presencial)" })}</h3>
              <p className="mt-3 text-sm leading-7 text-emerald-950/70">{t({ en: "Add these to any onsite program. Prices are per person in USD and paid with your tuition. Click an item to see its price.", es: "Agrégalos a cualquier programa presencial. Los precios son por persona en USD y se pagan junto con la colegiatura. Haz clic en un concepto para ver su precio." })}</p>
            </div>
            <div className="mt-7 grid gap-3 md:grid-cols-2">
              {TEACHER_TRAINING_ADD_ONS.map(addOn => (
                <details key={addOn.id} data-tt-addon={addOn.id} className="group rounded-2xl border border-emerald-900/15 bg-[#fcfbf6]">
                  <summary className={`flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold ${focus}`}>
                    <span>{t(addOn.name)}<span className="mt-1 block text-xs font-normal text-emerald-800">{t({ en: "Click to see price", es: "Haz clic para ver el precio" })}</span></span>
                    <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="border-t border-emerald-900/10 px-4 pb-4 pt-4">
                    <p className="text-2xl font-black">{formatUsd(addOn.priceUsd)} USD <span className="text-sm font-semibold text-emerald-950/60">{t(addOn.unit)}</span></p>
                    <p className="mt-2 text-xs leading-6 text-emerald-950/75">{t(addOn.note)}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>

          {/* What's included / not */}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-emerald-900/10 bg-white p-7">
              <h3 className="text-xl font-black">{t({ en: "Every program includes", es: "Todos los programas incluyen" })}</h3>
              <ul className="mt-4 space-y-2 text-sm leading-6">
                {[
                  { en: "Live instruction from UOIA lead trainers", es: "Clases en vivo con formadores principales de UOIA" },
                  { en: "STEAM, ESL and AI tool workshops", es: "Talleres de STEAM, ESL y herramientas de IA" },
                  { en: "Bilingual digital handbook and lesson templates", es: "Manual digital bilingüe y plantillas de clases" },
                  { en: "Cohort community and post-program Q&A session", es: "Comunidad del grupo y sesión de preguntas posterior" },
                  { en: "UOIA Certificate of Completion", es: "Certificado de terminación de UOIA" },
                ].map(i => <li key={i.en} className="flex gap-2"><Check className="mt-1 h-4 w-4 flex-none text-emerald-700" aria-hidden="true" />{t(i)}</li>)}
              </ul>
            </div>
            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-7 text-amber-950">
              <h3 className="text-xl font-black">{t({ en: "Not included", es: "No incluido" })}</h3>
              <ul className="mt-4 space-y-2 text-sm leading-6">
                {[
                  { en: "Flights and travel insurance", es: "Vuelos y seguro de viaje" },
                  { en: "Housing and meals (see add-ons)", es: "Vivienda y alimentos (ver complementos)" },
                  { en: "Visa or FMM fees and immigration requirements", es: "Cuotas de visa o FMM y requisitos migratorios" },
                  { en: "Personal devices unless stated in the program", es: "Dispositivos personales, salvo lo indicado en el programa" },
                ].map(i => <li key={i.en} className="flex gap-2"><X className="mt-1 h-4 w-4 flex-none" aria-hidden="true" />{t(i)}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Schedule */}
      <section id="schedule" className="scroll-mt-24 bg-white py-20">
        <div className="container grid gap-10 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[.16em] text-emerald-800"><MapPin className="h-4 w-4" aria-hidden="true" />{t({ en: "Onsite week in Mérida", es: "Semana presencial en Mérida" })}</div>
            <h2 className="mt-4 text-3xl font-black sm:text-4xl">{t({ en: "Four days of live classes. Afternoons to explore.", es: "Cuatro días de clases en vivo. Tardes para explorar." })}</h2>
            <div className="mt-6 overflow-hidden rounded-2xl border border-emerald-900/10">
              {schedule.onsite.map(row => (
                <div key={row.time} className="flex gap-4 border-b border-emerald-900/10 bg-[#fcfbf6] px-5 py-4 last:border-b-0"><span className="w-28 flex-none text-sm font-black text-emerald-800">{row.time}</span><span className="text-sm leading-6">{t(row)}</span></div>
              ))}
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[.16em] text-emerald-800"><Monitor className="h-4 w-4" aria-hidden="true" />{t({ en: "Online week", es: "Semana en línea" })}</div>
            <h2 className="mt-4 text-3xl font-black sm:text-4xl">{t({ en: "Fits around a teaching job.", es: "Compatible con tu trabajo docente." })}</h2>
            <div className="mt-6 overflow-hidden rounded-2xl border border-emerald-900/10">
              {schedule.online.map(row => (
                <div key={row.time} className="flex gap-4 border-b border-emerald-900/10 bg-[#fcfbf6] px-5 py-4 last:border-b-0"><span className="w-28 flex-none text-sm font-black text-emerald-800">{row.time}</span><span className="text-sm leading-6">{t(row)}</span></div>
              ))}
            </div>
            <p className="mt-4 text-xs leading-6 text-emerald-950/60">{t({ en: "Schedules are sample times; final cohort schedules are confirmed by Admissions before you pay.", es: "Los horarios son ejemplos; Admisiones confirma el horario final del grupo antes de que pagues." })}</p>
          </div>
        </div>
      </section>

      {/* Groups & payment */}
      <section id="groups" className="scroll-mt-24 border-y border-emerald-900/10 bg-[#0d223f] py-20 text-white">
        <div className="container grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-4 py-2 text-sm font-bold text-amber-100"><CreditCard className="h-4 w-4" aria-hidden="true" />{t({ en: "Pricing, groups & payments", es: "Cuotas, grupos y pagos" })}</div>
            <h2 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl">{t({ en: "U.S. schools and international teachers pay in USD.", es: "Escuelas de EE. UU. y docentes internacionales pagan en USD." })}</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-200">{t({ en: "Send a team from your school or district and pay with one invoice. Payments come from the United States or from outside Mexico directly to UOIA in Mérida — no peso conversion, no local cash needed.", es: "Envía a un equipo de tu escuela o distrito y paga con una sola factura. Los pagos se hacen desde EE. UU. o desde fuera de México directamente a UOIA en Mérida — sin conversión a pesos ni pagos locales en efectivo." })}</p>
          </div>
          <div className="rounded-[2rem] border border-white/15 bg-white/5 p-7 backdrop-blur-sm sm:p-8">
            <ul className="space-y-5">
              {[
                ["01", t({ en: `Save ${TEACHER_TRAINING_POLICIES.groupDiscount.percent}% for 3+ teachers from the same school or district`, es: `Ahorra ${TEACHER_TRAINING_POLICIES.groupDiscount.percent}% con 3 o más docentes de la misma escuela o distrito` })],
                ["02", t({ en: `Save ${TEACHER_TRAINING_POLICIES.groupPlus.percent}% for 6+ teachers, or request a custom cohort with your dates`, es: `Ahorra ${TEACHER_TRAINING_POLICIES.groupPlus.percent}% con 6 o más docentes, o solicita un grupo a tu medida con tus fechas` })],
                ["03", t({ en: `Reserve seats with a ${formatUsd(TEACHER_TRAINING_POLICIES.depositUsd)} USD deposit per teacher; pay the balance in full or in two installments`, es: `Reserva lugares con un depósito de ${formatUsd(TEACHER_TRAINING_POLICIES.depositUsd)} USD por docente; paga el saldo completo o en dos partes` })],
                ["04", t({ en: "Pay by international card or USD bank transfer (ACH or wire) — a UOIA receipt is issued for every payment", es: "Paga con tarjeta internacional o transferencia en USD (ACH o internacional) — emitimos un recibo de UOIA por cada pago" })],
              ].map(([n, text]) => (
                <li key={n} className="flex gap-4">
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-amber-400 font-black text-[#0d223f]">{n}</span>
                  <p className="text-sm leading-7 text-white/85">{text}</p>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild className="bg-white font-bold text-emerald-900 hover:bg-emerald-50"><Link href="/contact">{t({ en: "Request a group quote", es: "Solicita una cotización grupal" })} <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
              <Button asChild variant="outline" className="border-white/30 bg-transparent font-bold text-white hover:bg-white/10"><Link href="/schedule-visit">{t({ en: "Plan a Mérida visit", es: "Planea una visita a Mérida" })}</Link></Button>
            </div>
          </div>
        </div>
      </section>

      {/* Visa & stay */}
      <section id="visa" className="scroll-mt-24 bg-white py-20">
        <div className="container grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[.16em] text-emerald-800"><Globe2 className="h-4 w-4" aria-hidden="true" />{t({ en: "Visa & stay", es: "Visa y estancia" })}</div>
            <h2 className="mt-4 text-4xl font-black tracking-tight">{t({ en: "Six months is our longest program.", es: "Seis meses es nuestro programa más largo." })}</h2>
            <p className="mt-5 text-lg leading-relaxed text-emerald-950/75">{t({ en: "Our 6-week, 3-month and 6-month programs are designed to fit within the 180-day visitor permit (FMM) that Mexico grants to many nationalities, including U.S. citizens.", es: "Nuestros programas de 6 semanas, 3 meses y 6 meses están diseñados para caber dentro del permiso de visitante (FMM) de 180 días que México otorga a muchas nacionalidades, incluidos los ciudadanos de EE. UU." })}</p>
            <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950">
              <strong>{t({ en: "Important: ", es: "Importante: " })}</strong>
              {t({ en: "Entry rules depend on your nationality and are decided by Mexican immigration officers. Some nationalities need a Mexican visitor visa. UOIA does not sponsor visas or guarantee entry. Confirm your documents with the Mexican consulate or the official INM website before booking flights.", es: "Las reglas de entrada dependen de tu nacionalidad y las deciden los oficiales de inmigración mexicanos. Algunas nacionalidades necesitan visa de visitante mexicana. UOIA no patrocina visas ni garantiza la entrada. Confirma tus documentos con el consulado mexicano o el sitio oficial del INM antes de comprar vuelos." })}
              <a href="https://www.gob.mx/inm" target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-1.5 font-bold underline underline-offset-4">INM · Instituto Nacional de Migración <ExternalLink className="h-3 w-3" aria-hidden="true" /><span className="sr-only">{t({ en: " (opens in a new tab)", es: " (se abre en otra pestaña)" })}</span></a>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              { icon: CalendarDays, title: { en: "6 weeks", es: "6 semanas" }, text: { en: "Short, intensive stay. Many teachers use it during summer break.", es: "Estancia corta e intensiva. Muchos docentes la aprovechan en vacaciones de verano." } },
              { icon: CalendarDays, title: { en: "3 months", es: "3 meses" }, text: { en: "A full semester in Mérida with practicum in UOIA classrooms.", es: "Un semestre completo en Mérida con práctica en aulas de UOIA." } },
              { icon: CalendarDays, title: { en: "6 months", es: "6 meses" }, text: { en: "Up to 180 days, the maximum stay under a Mexican visitor permit for many nationalities.", es: "Hasta 180 días, la estancia máxima bajo un permiso de visitante mexicano para muchas nacionalidades." } },
              { icon: ShieldCheck, title: { en: "Travel checklist", es: "Lista de viaje" }, text: { en: "Valid passport, confirmed FMM or visa, travel insurance and your UOIA acceptance letter.", es: "Pasaporte vigente, FMM o visa confirmados, seguro de viaje y tu carta de aceptación de UOIA." } },
            ].map(item => {
              const Icon = item.icon;
              return (
                <article key={item.title.en} className="rounded-3xl border border-emerald-900/10 bg-[#fcfbf6] p-6 shadow-sm">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><Icon className="h-5 w-5" aria-hidden="true" /></div>
                  <h3 className="mt-4 text-lg font-black">{t(item.title)}</h3>
                  <p className="mt-2 text-sm leading-6 text-emerald-950/70">{t(item.text)}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 border-t border-emerald-900/10 bg-[#f8f5ec] py-20">
        <div className="container max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-800">FAQ</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{t({ en: "Questions teachers ask us", es: "Preguntas que nos hacen los docentes" })}</h2>
          <div className="mt-8 space-y-3">
            {faq.map(item => (
              <details key={item.q.en} className="group rounded-2xl border border-emerald-900/10 bg-white">
                <summary className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-bold ${focus}`}>
                  <span>{t(item.q)}</span>
                  <ChevronDown aria-hidden="true" className="h-5 w-5 flex-none transition-transform group-open:rotate-180" />
                </summary>
                <p className="border-t border-emerald-900/10 px-5 py-4 text-sm leading-7 text-emerald-950/80">{t(item.a)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white py-20">
        <div className="container">
          <div className="rounded-[2.25rem] bg-gradient-to-br from-emerald-700 via-emerald-800 to-[#073b4c] px-7 py-12 text-center text-white shadow-2xl sm:px-12 sm:py-16">
            <div className="mx-auto max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-bold"><Laptop className="h-4 w-4" aria-hidden="true" />{t({ en: "Next cohort seats are limited", es: "Lugares limitados en el próximo grupo" })}</div>
              <h2 className="text-4xl font-black tracking-tight sm:text-5xl">{t({ en: "Teach STEAM, ESL and AI with confidence this school year.", es: "Enseña STEAM, ESL e IA con seguridad este ciclo escolar." })}</h2>
              <p className="mt-5 text-lg leading-relaxed text-emerald-100">{t({ en: "Apply in a few minutes. Admissions will confirm your cohort dates, format and a secure USD payment link.", es: "Solicita en unos minutos. Admisiones confirmará las fechas de tu grupo, el formato y un enlace de pago seguro en USD." })}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" className="bg-white px-6 font-bold text-emerald-800 hover:bg-emerald-50"><Link href="/apply">{t({ en: "Start your application", es: "Inicia tu solicitud" })} <ArrowRight className="ml-2 h-5 w-5" /></Link></Button>
                <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent px-6 font-bold text-white hover:bg-white/10"><Link href="/contact">{t({ en: "Ask Admissions", es: "Pregunta a Admisiones" })}</Link></Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
