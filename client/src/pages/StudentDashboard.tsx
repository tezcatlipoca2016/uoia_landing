import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Compass,
  ExternalLink,
  Gamepad2,
  Home,
  Info,
  Leaf,
  Laptop,
  LifeBuoy,
  Search,
  ShieldCheck,
  Trophy,
  Vote,
  type LucideIcon,
} from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import StudentCouncilCandidates from "@/components/StudentCouncilCandidates";
import StudentCouncilElectionInfo from "@/components/StudentCouncilElectionInfo";
import { STUDENT_COUNCIL_VOTING_URL } from "@/lib/studentCouncilVoting";
import {
  filterStudentResources,
  type StudentLearningResource,
  type StudentResourceCategory,
  type StudentResourceFilterCategory,
} from "@/lib/studentLearningResources";

const STUDENT_PORTAL_URL = "https://uni1starstimeback.click/login";
const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2";
const interaction = "transition-transform duration-150 ease-out motion-reduce:transition-none motion-safe:active:scale-[0.98]";

const resourceStyles: Record<StudentResourceCategory, {
  icon: LucideIcon;
  top: string;
  iconBox: string;
  category: string;
  button: string;
  notice: string;
}> = {
  finance: {
    icon: BarChart3,
    top: "bg-[#fff3d2] text-amber-950",
    iconBox: "bg-amber-200/60 text-amber-900",
    category: "bg-amber-100 text-amber-950",
    button: "bg-amber-200 text-amber-950 hover:bg-amber-300",
    notice: "bg-amber-50 text-amber-950",
  },
  sport: {
    icon: Trophy,
    top: "bg-[#e9f2fd] text-blue-950",
    iconBox: "bg-blue-200/60 text-blue-900",
    category: "bg-blue-100 text-blue-950",
    button: "bg-blue-800 text-white hover:bg-blue-900",
    notice: "bg-blue-50 text-blue-950",
  },
  community: {
    icon: Leaf,
    top: "bg-[#eaf1df] text-emerald-950",
    iconBox: "bg-emerald-200/60 text-emerald-900",
    category: "bg-emerald-100 text-emerald-950",
    button: "bg-emerald-800 text-white hover:bg-emerald-900",
    notice: "bg-[#f0f5e8] text-emerald-950",
  },
  edtech: {
    icon: Laptop,
    top: "bg-[#eff1ff] text-indigo-950",
    iconBox: "bg-white text-indigo-900",
    category: "bg-indigo-100 text-indigo-950",
    button: "bg-indigo-800 text-white hover:bg-indigo-900",
    notice: "bg-indigo-50 text-indigo-950",
  },
  games: {
    icon: Gamepad2,
    top: "bg-[#f2ecff] text-violet-950",
    iconBox: "bg-violet-200/60 text-violet-900",
    category: "bg-violet-100 text-violet-950",
    button: "bg-violet-800 text-white hover:bg-violet-900",
    notice: "bg-violet-50 text-violet-950",
  },
};

const copy = {
  en: {
    heading: "Student Dashboard",
    eyebrow: "Universal One · Student resources",
    intro: "A little curiosity. A world of possibilities.",
    lead: "Practice typing and reading, explore digital and financial skills, play educational games from around the world, grow your game, and discover our eco-community. Choose a resource and continue on its own website.",
    navigation: "Student resource navigation",
    sidebarTitle: "Your launchpad",
    sidebarBody: "A public resource directory for students and families.",
    resources: "Explore resources",
    support: "Teacher support",
    home: "Academy home",
    portal: "Student Portal",
    portalEyebrow: "For enrolled learners",
    portalHeading: "Looking for your Student Portal?",
    portalBody: "Your existing portal is still here. This public directory does not replace it.",
    portalAction: "Open Student Portal",
    newTab: "Opens in a new tab",
    noticeTitle: "One launchpad. Separate learning sites.",
    noticeBody: "This dashboard opens resources; each site manages its own sign-in and progress. No grades or course completion are synced here, and signing in to one site does not sign you in to another.",
    resourceEyebrow: "Learn · Play · Connect",
    resourceTitle: "Find your next learning resource",
    resourceIntro: "Browse learning tools, courses and community resources, or narrow your search by interest.",
    search: "Search resources",
    searchPlaceholder: "Try lessons, soccer, or nature…",
    filterLabel: "Filter resources by category",
    all: "All",
    finance: "Finance",
    sport: "Sport",
    community: "Community",
    edtech: "Learning software",
    games: "Educational games",
    category: "Category",
    details: "What to explore",
    reset: "Clear search and filters",
    emptyTitle: "No matching resources",
    emptyBody: "Try a shorter search, choose another category, or clear your search and filters to see all resources.",
    supportEyebrow: "A guide for your next step",
    supportHeading: "Not sure where to begin?",
    supportBody: "Ask your teacher which resource fits your readiness and goals. For access questions, use the help available on each destination site.",
    supportAction: "Contact teacher support",
  },
  es: {
    heading: "Panel del estudiante",
    eyebrow: "Universal One · Recursos para estudiantes",
    intro: "Un poco de curiosidad. Un mundo de posibilidades.",
    lead: "Practica mecanografía y lectura, explora habilidades digitales y financieras, disfruta juegos educativos de distintas partes del mundo, mejora tu juego y descubre nuestra eco-comunidad. Elige un recurso y continúa en su propio sitio web.",
    navigation: "Navegación de recursos para estudiantes",
    sidebarTitle: "Tu punto de partida",
    sidebarBody: "Un directorio público de recursos para estudiantes y familias.",
    resources: "Explorar recursos",
    support: "Apoyo docente",
    home: "Inicio de la Academia",
    portal: "Portal del estudiante",
    portalEyebrow: "Para estudiantes inscritos",
    portalHeading: "¿Buscas tu Portal del estudiante?",
    portalBody: "Tu portal de siempre sigue aquí. Este directorio público no lo sustituye.",
    portalAction: "Abrir Portal del estudiante",
    newTab: "Se abre en una pestaña nueva",
    noticeTitle: "Un punto de partida. Sitios de aprendizaje separados.",
    noticeBody: "Este panel abre recursos; cada sitio gestiona su propio inicio de sesión y progreso. Aquí no se sincronizan calificaciones ni la finalización de cursos, e iniciar sesión en un sitio no te conecta a otro.",
    resourceEyebrow: "Aprender · Jugar · Conectar",
    resourceTitle: "Encuentra tu próximo recurso de aprendizaje",
    resourceIntro: "Explora herramientas, cursos y recursos de la comunidad o busca según tus intereses.",
    search: "Buscar recursos",
    searchPlaceholder: "Prueba lecciones, fútbol o naturaleza…",
    filterLabel: "Filtrar recursos por categoría",
    all: "Todos",
    finance: "Finanzas",
    sport: "Deporte",
    community: "Comunidad",
    edtech: "Software educativo",
    games: "Juegos educativos",
    category: "Categoría",
    details: "Qué puedes explorar",
    reset: "Borrar búsqueda y filtros",
    emptyTitle: "No hay recursos que coincidan",
    emptyBody: "Prueba una búsqueda más breve, elige otra categoría o borra la búsqueda y los filtros para ver todos los recursos.",
    supportEyebrow: "Orientación para tu siguiente paso",
    supportHeading: "¿No sabes por dónde empezar?",
    supportBody: "Pregunta a tu docente qué recurso se adapta a tu preparación y tus metas. Para dudas de acceso, usa la ayuda disponible en cada sitio de destino.",
    supportAction: "Contactar al equipo docente",
  },
} as const;

function ResourceCard({ resource, isSpanish }: {
  resource: StudentLearningResource;
  isSpanish: boolean;
}) {
  const language = isSpanish ? "es" : "en";
  const text = copy[language];
  const style = resourceStyles[resource.categoryId];
  const Icon = style.icon;
  const secondary = resource.secondaryLink;

  return (
    <article
      id={resource.id}
      data-resource-id={resource.id}
      aria-labelledby={`${resource.id}-title`}
      className="row-span-5 grid min-w-0 scroll-mt-28 grid-rows-subgrid gap-y-0 overflow-hidden rounded-3xl border border-emerald-950/10 bg-white text-emerald-950 shadow-[0_10px_32px_-20px_rgba(6,78,59,.28)]"
    >
      <div data-resource-section="header" className={`relative overflow-hidden p-6 ${style.top}`}>
        <Icon aria-hidden="true" className="pointer-events-none absolute -right-5 -top-4 h-36 w-36 rotate-12 opacity-[0.07]" strokeWidth={1} />
        <div className="relative flex items-center justify-between gap-3">
          <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${style.iconBox}`}>
            <Icon aria-hidden="true" className="h-7 w-7" strokeWidth={1.7} />
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-[.16em]">{text.category}</p>
            <p className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-bold ${style.category}`}>{resource.category[language]}</p>
          </div>
        </div>
        <h3 id={`${resource.id}-title`} className="relative mt-5 min-h-15 text-2xl font-black leading-tight tracking-tight">{resource.title[language]}</h3>
        <p className="relative mt-2 text-sm font-semibold leading-6">{resource.tagline[language]}</p>
      </div>

      <p data-resource-section="description" className="px-6 pt-6 text-sm leading-6 text-emerald-950/80">{resource.description[language]}</p>
      <div data-resource-section="details" className="px-6 pt-6">
        <h4 className="text-xs font-bold uppercase tracking-[.1em] text-emerald-800">{text.details}</h4>
        <ul className="mt-3 space-y-3">
          {resource.details[language].map((detail) => (
            <li key={detail} className="flex items-start gap-2.5 text-sm leading-6 text-emerald-950/85">
              <ArrowRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-emerald-700" />
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      </div>
      <div data-resource-section="notice" className={`mx-6 mt-6 rounded-2xl p-4 ${style.notice}`}>
        <p className="flex items-center gap-2 text-sm font-bold">
          <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />
          {resource.noticeTitle[language]}
        </p>
        <p className="mt-2 text-xs leading-6">{resource.notice[language]}</p>
      </div>
      <div data-resource-section="actions" className="p-6">
        <Button asChild className={`h-auto min-h-12 w-full whitespace-normal rounded-xl px-4 py-3 text-center font-bold ${style.button} ${focusRing} ${interaction}`}>
          <a href={resource.url} target="_blank" rel="noopener noreferrer">
            <span>{resource.actionLabel[language]}</span>
            <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span className="sr-only"> ({text.newTab})</span>
          </a>
        </Button>
        <div className="mt-2 min-h-11">
          {secondary && (
            secondary.kind === "external" ? (
              <a
                href={secondary.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-emerald-800 underline decoration-emerald-800/35 underline-offset-4 hover:text-emerald-950 ${focusRing} ${interaction}`}
              >
                <span>{secondary.label[language]}</span>
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span className="sr-only"> ({text.newTab})</span>
              </a>
            ) : (
              <Link
                href={secondary.href}
                className={`inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-emerald-800 underline decoration-emerald-800/35 underline-offset-4 hover:text-emerald-950 ${focusRing} ${interaction}`}
              >
                <span>{secondary.label[language]}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              </Link>
            )
          )}
        </div>
      </div>
    </article>
  );
}

export function StudentCouncilVotingCard({ isSpanish }: { isSpanish: boolean }) {
  return (
    <section id="student-council-voting" aria-labelledby="student-council-voting-title" lang={isSpanish ? "es" : "en"} translate="no" className="notranslate mt-6 grid scroll-mt-28 gap-5 rounded-3xl border border-indigo-900/15 bg-[#eff1ff] p-6 text-indigo-950 sm:p-7 xl:grid-cols-[minmax(0,1fr)_260px]">
      <div>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.12em] text-indigo-800"><Vote className="h-5 w-5 shrink-0" aria-hidden="true" />{isSpanish ? "Votación especial · Participación estudiantil" : "Special voting · Student voice"}</p>
        <h2 id="student-council-voting-title" className="mt-3 text-2xl font-black">{isSpanish ? "Votación del Consejo Estudiantil" : "Student Council Voting"}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-indigo-950/80">{isSpanish ? "Conoce a los candidatos y entra al portal de votación del Consejo Estudiantil. Usa tu ID de estudiante y el código privado de votación que te entregó tu docente." : "Meet the candidates and open the Student Council voting portal. Use your student ID and the private voting code your teacher provided."}</p>
      </div>
      <div className="self-center">
        <Button asChild className={`h-auto min-h-12 w-full whitespace-normal rounded-xl bg-indigo-800 px-4 py-3 text-center font-bold text-white hover:bg-indigo-900 ${focusRing} ${interaction}`}><a href={STUDENT_COUNCIL_VOTING_URL} target="_blank" rel="noopener noreferrer">{isSpanish ? "Abrir votación estudiantil" : "Open student voting"}<ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="sr-only"> ({isSpanish ? "Se abre en una pestaña nueva" : "Opens in a new tab"})</span></a></Button>
        <p className="mt-3 text-xs leading-6 text-indigo-950/70">{isSpanish ? "Vota solo en el portal oficial. Tu código de votación es distinto del código del software escolar; no lo compartas." : "Vote only on the official portal. Your voting code is separate from the school software code; keep it private."}</p>
      </div>
      <StudentCouncilCandidates isSpanish={isSpanish} />
      <StudentCouncilElectionInfo isSpanish={isSpanish} />
    </section>
  );
}

/** Standalone public content; SSR-safe and independent of auth or providers. */
export function StudentDashboardContent({ isSpanish }: { isSpanish: boolean }) {
  const language = isSpanish ? "es" : "en";
  const text = copy[language];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<StudentResourceFilterCategory>("all");
  const resources = filterStudentResources(query, category, isSpanish);
  const filters: StudentResourceFilterCategory[] = ["all", "edtech", "games", "finance", "sport", "community"];
  const hasFilters = query.length > 0 || category !== "all";
  const resetFilters = () => {
    setQuery("");
    setCategory("all");
  };
  const resultCount = isSpanish
    ? `${resources.length} ${resources.length === 1 ? "recurso disponible" : "recursos disponibles"}`
    : `${resources.length} ${resources.length === 1 ? "resource available" : "resources available"}`;
  const navAction = `inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-900/10 bg-white px-3 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50 lg:w-full lg:justify-start lg:border-transparent lg:bg-transparent ${focusRing} ${interaction}`;

  return (
    <main lang={language} translate="no" className="notranslate min-w-0 bg-[#f8f5ec] pb-16 pt-20 text-emerald-950 sm:pb-20">
      <div className="mx-auto grid max-w-[1440px] min-w-0 gap-7 px-4 pt-7 sm:px-7 lg:grid-cols-[208px_minmax(0,1fr)] lg:gap-9 lg:px-8 lg:pt-10">
        <aside className="min-w-0 lg:self-start">
          <div className="lg:sticky lg:top-[6.5rem]">
            <div className="hidden lg:block">
              <div aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-800 text-white shadow-sm">
                <Compass className="h-6 w-6" />
              </div>
              <p className="mt-4 text-lg font-black tracking-tight">{text.sidebarTitle}</p>
              <p className="mt-2 text-xs leading-6 text-emerald-950/70">{text.sidebarBody}</p>
            </div>
            <nav aria-label={text.navigation} className="flex flex-wrap gap-2 lg:mt-7 lg:flex-col">
              <a href="#student-resources" className={navAction}>
                <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />{text.resources}
              </a>
              <a href="#student-council-voting" className={navAction}>
                <Vote aria-hidden="true" className="h-4 w-4 shrink-0" />{isSpanish ? "Candidatos del consejo" : "Council candidates"}
              </a>
              <a href="#student-support" className={navAction}>
                <LifeBuoy aria-hidden="true" className="h-4 w-4 shrink-0" />{text.support}
              </a>
              <a href={STUDENT_PORTAL_URL} target="_blank" rel="noopener noreferrer" className={navAction}>
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                {text.portal}<span className="sr-only"> ({text.newTab})</span>
              </a>
              <Link href="/contact" className={navAction}>
                <LifeBuoy aria-hidden="true" className="h-4 w-4 shrink-0" />{text.supportAction}
              </Link>
              <Link href="/" className={navAction}>
                <Home aria-hidden="true" className="h-4 w-4 shrink-0" />{text.home}
              </Link>
            </nav>
          </div>
        </aside>

        <div className="min-w-0">
          <header>
            <p className="text-xs font-bold uppercase leading-6 tracking-[.13em] text-emerald-800">{text.eyebrow}</p>
            <h1 className="mt-3 text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl">{text.heading}</h1>
            <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div className="relative overflow-hidden rounded-3xl bg-emerald-900 p-6 text-white shadow-[0_12px_32px_-20px_rgba(6,78,59,.4)] sm:p-8">
                <Compass aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-9 h-56 w-56 text-emerald-200 opacity-[0.07]" strokeWidth={1} />
                <h2 className="relative max-w-lg text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{text.intro}</h2>
                <p className="relative mt-4 max-w-xl text-sm leading-7 text-emerald-50">{text.lead}</p>
              </div>
              <section aria-labelledby="student-portal-title" className="rounded-3xl border border-amber-800/15 bg-[#fff6df] p-6 text-emerald-950 shadow-[0_10px_30px_-22px_rgba(120,80,20,.3)]">
                <p className="text-[11px] font-bold uppercase tracking-[.12em] text-amber-900">{text.portalEyebrow}</p>
                <h2 id="student-portal-title" className="mt-2 text-lg font-bold leading-7">{text.portalHeading}</h2>
                <p className="mt-2 text-sm leading-6 text-emerald-950/80">{text.portalBody}</p>
                <Button asChild className={`mt-4 h-auto min-h-12 w-full whitespace-normal rounded-xl bg-emerald-800 px-4 py-3 text-white hover:bg-emerald-900 ${focusRing} ${interaction}`}>
                  <a href={STUDENT_PORTAL_URL} target="_blank" rel="noopener noreferrer">
                    <span>{text.portalAction}</span>
                    <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span className="sr-only"> ({text.newTab})</span>
                  </a>
                </Button>
              </section>
            </div>
          </header>

          <section aria-labelledby="student-included-software" className="mt-6 rounded-3xl border border-emerald-800/20 bg-emerald-50 p-6 text-emerald-950 sm:flex sm:items-center sm:justify-between sm:gap-6">
            <div className="max-w-2xl"><h2 id="student-included-software" className="text-xl font-black">{isSpanish ? "Estudiantes de Universal One: software incluido" : "Universal One students: your software is included"}</h2><p className="mt-3 text-sm leading-7 text-emerald-950/80">{isSpanish ? "Typebridge, StarNet Quest y Amoxcalli sin costo adicional. Entra con el código escolar que te compartió tu docente; no compres una licencia." : "Typebridge, StarNet Quest and Amoxcalli at no additional charge. Enter the school code your teacher shared—do not buy a license."}</p></div>
            <Button asChild className="mt-4 h-auto min-h-12 shrink-0 whitespace-normal rounded-xl bg-emerald-800 px-5 py-3 text-white hover:bg-emerald-900 sm:mt-0"><Link href="/student-software"><ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />{isSpanish ? "Entrar con código escolar" : "Enter with school code"}</Link></Button>
          </section>

          <StudentCouncilVotingCard isSpanish={isSpanish} />

          <section aria-labelledby="student-directory-notice" className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-900/15 bg-white p-5 text-emerald-950">
            <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <h2 id="student-directory-notice" className="text-sm font-bold">{text.noticeTitle}</h2>
              <p className="mt-1.5 text-sm leading-6 text-emerald-950/80">{text.noticeBody}</p>
            </div>
          </section>

          <section id="student-resources" aria-labelledby="student-resources-title" className="mt-10 scroll-mt-28">
            <p className="text-[11px] font-bold uppercase tracking-[.15em] text-emerald-800">{text.resourceEyebrow}</p>
            <h2 id="student-resources-title" className="mt-2 text-2xl font-black leading-tight tracking-tight sm:text-3xl">{text.resourceTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-emerald-950/75">{text.resourceIntro}</p>

            <div className="mt-6 rounded-2xl border border-emerald-950/10 bg-white p-4 text-emerald-950 sm:p-5">
              <label htmlFor="student-resource-search" className="block text-sm font-bold">{text.search}</label>
              <div className="relative mt-2">
                <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-700" />
                <input
                  id="student-resource-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={text.searchPlaceholder}
                  autoComplete="off"
                  aria-controls="student-resource-results"
                  className={`min-h-12 w-full min-w-0 rounded-xl border border-emerald-900/20 bg-[#fcfbf7] py-3 pl-11 pr-4 text-base text-emerald-950 placeholder:text-emerald-950/60 ${focusRing}`}
                />
              </div>
              <div role="group" aria-label={text.filterLabel} className="mt-4 flex flex-wrap gap-2">
                {filters.map((filter) => (
                  <Button
                    key={filter}
                    type="button"
                    variant="outline"
                    aria-pressed={category === filter}
                    aria-controls="student-resource-results"
                    onClick={() => setCategory(filter)}
                    className={`h-auto min-h-11 rounded-full border px-4 py-2 font-semibold ${category === filter ? "border-emerald-800 bg-emerald-800 text-white hover:bg-emerald-900 hover:text-white" : "border-emerald-900/15 bg-[#fcfbf7] text-emerald-900 hover:bg-emerald-50 hover:text-emerald-950"} ${focusRing} ${interaction}`}
                  >
                    {text[filter]}
                  </Button>
                ))}
              </div>
            </div>

            <div className="my-4 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <p role="status" aria-live="polite" aria-atomic="true" className="text-sm font-semibold text-emerald-800">{resultCount}</p>
              {hasFilters && (
                <Button type="button" variant="ghost" onClick={resetFilters} className={`h-auto min-h-11 rounded-lg bg-transparent px-3 text-emerald-800 hover:bg-emerald-100 hover:text-emerald-950 ${focusRing} ${interaction}`}>
                  {text.reset}
                </Button>
              )}
            </div>

            <div id="student-resource-results" className="grid min-w-0 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
              {resources.map((resource) => <ResourceCard key={resource.id} resource={resource} isSpanish={isSpanish} />)}
              {resources.length === 0 && (
                <div className="col-span-full rounded-3xl border border-dashed border-emerald-900/25 bg-white px-6 py-10 text-center text-emerald-950">
                  <Search aria-hidden="true" className="mx-auto h-8 w-8 text-emerald-700" />
                  <h3 className="mt-4 text-xl font-bold">{text.emptyTitle}</h3>
                  <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-emerald-950/75">{text.emptyBody}</p>
                  <Button type="button" onClick={resetFilters} className={`mt-5 h-auto min-h-12 whitespace-normal rounded-xl bg-emerald-800 px-5 py-3 text-white hover:bg-emerald-900 ${focusRing} ${interaction}`}>
                    {text.reset}
                  </Button>
                </div>
              )}
            </div>
          </section>

          <section id="student-support" aria-labelledby="student-support-title" className="mt-8 scroll-mt-28 rounded-3xl border border-emerald-900/10 bg-[#eaf0e1] p-6 text-emerald-950 sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[.12em] text-emerald-800">{text.supportEyebrow}</p>
                <h2 id="student-support-title" className="mt-2 text-xl font-black tracking-tight">{text.supportHeading}</h2>
                <p className="mt-3 text-sm leading-7 text-emerald-950/80">{text.supportBody}</p>
              </div>
              <Button asChild variant="outline" className={`h-auto min-h-12 whitespace-normal rounded-xl border-emerald-900/20 bg-white px-4 py-3 text-emerald-900 hover:bg-emerald-50 hover:text-emerald-950 ${focusRing} ${interaction}`}>
                <Link href="/contact">
                  <LifeBuoy aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{text.supportAction}</span>
                </Link>
              </Button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default function StudentDashboard() {
  const { language } = useLanguage();
  const isSpanish = language === "es";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${copy[isSpanish ? "es" : "en"].heading} | Universal One International Academy`;
    return () => { document.title = previousTitle; };
  }, [isSpanish]);

  return (
    <div className="min-h-screen min-w-0 bg-[#f8f5ec] text-emerald-950">
      <NavBar />
      <StudentDashboardContent isSpanish={isSpanish} />
      <Footer />
    </div>
  );
}
