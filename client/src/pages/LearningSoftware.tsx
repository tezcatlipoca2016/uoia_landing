import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { ArrowRight, BarChart3, Check, ChevronDown, ExternalLink, Gamepad2, ShieldCheck, Trophy, Users } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { edTechTools } from "@/lib/edTechTools";
import { learningSoftwareDirectory } from "@/lib/learningSoftwareDirectory";
import { edTechLicenseHref } from "@/lib/edTechLicensing";
import SoftwareScreenshotPreview from "@/components/SoftwareScreenshotPreview";
import { getEdTechLicensePrice } from "@shared/edTechLicenseCatalog";
import EdTechTimeFeature from "@/components/EdTechTimeFeature";

type ProductId = "typebridge" | "starnetquest" | "amoxcalli" | "bundle";
type Term = "semester" | "annual";
type Tier = "individual" | "family";
type Currency = "mxn" | "usd";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700";
const studentArcade = learningSoftwareDirectory.find(resource => resource.id === "steam-arcade");

export function LearningToolsDirectory({ isSpanish }: { isSpanish: boolean }) {
  const language = isSpanish ? "es" : "en";
  return (
    <section id="learning-tools" aria-labelledby="learning-tools-title" lang={language} translate="no" className="notranslate mb-14 scroll-mt-28 text-emerald-950">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-800">{isSpanish ? "Academia · Tecnología educativa" : "Academy · EdTech"}</p>
        <h2 id="learning-tools-title" className="mt-3 text-3xl font-black leading-tight sm:text-4xl">{isSpanish ? "Tus herramientas de aprendizaje, en un solo lugar." : "Your learning tools, all in one place."}</h2>
        <p className="mt-4 text-base leading-7 text-emerald-950/80">{isSpanish ? "Idiomas, lectura, tecnología, matemáticas, finanzas, fútbol y juegos educativos del mundo. Elige una herramienta y continúa en su propio sitio. Cada plataforma gestiona su acceso y progreso por separado." : "Languages, reading, technology, mathematics, finance, football and world educational games. Choose a tool and continue on its own website. Each platform manages its own access and progress."}</p>
      </div>
      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {learningSoftwareDirectory.map(resource => {
          const Icon = resource.categoryId === "games" ? Gamepad2 : resource.categoryId === "finance" ? BarChart3 : Trophy;
          const secondary = resource.secondaryLink;
          return <article key={resource.id} id={resource.id} data-learning-tool={resource.id} aria-labelledby={`${resource.id}-title`} className="row-span-5 grid min-w-0 scroll-mt-28 grid-rows-subgrid gap-y-0 overflow-hidden rounded-3xl border border-emerald-900/15 bg-white shadow-sm">
            <div data-tool-section="header" className="flex flex-col justify-end bg-[#eaf1df] p-6">
              <SoftwareScreenshotPreview toolId={resource.id} isSpanish={isSpanish} className="mb-6" />
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-emerald-900/10 bg-white p-1">
                  {resource.logo ? <img src={resource.logo} width="64" height="64" alt="" aria-hidden="true" className="h-full w-full object-contain" /> : <Icon className="h-8 w-8 text-emerald-800" aria-hidden="true" />}
                </div>
                <p className="rounded-full bg-white/80 px-3 py-1 text-right text-xs font-bold text-emerald-900">{resource.category[language]}</p>
              </div>
              <h3 id={`${resource.id}-title`} className="mt-5 text-2xl font-black leading-tight">{resource.title[language]}</h3>
              <p className="mt-2 min-h-12 text-sm font-semibold leading-6 text-emerald-800">{resource.tagline[language]}</p>
            </div>
            <p data-tool-section="description" className="px-6 pt-5 text-sm leading-7 text-emerald-950/80">{resource.description[language]}</p>
            <ul data-tool-section="details" className="space-y-2 px-6 pt-5 text-sm leading-6">{resource.details[language].map(detail => <li key={detail} className="flex items-start gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" /><span>{detail}</span></li>)}</ul>
            <div data-tool-section="notice" className="mx-6 mt-5 rounded-2xl bg-[#f8f5ec] p-4"><p className="text-sm font-bold">{resource.noticeTitle[language]}</p><p className="mt-2 text-xs leading-6 text-emerald-950/80">{resource.notice[language]}</p></div>
            <div data-tool-section="actions" className="p-6">
              <a href={resource.url} target="_blank" rel="noopener noreferrer" className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-center text-sm font-bold text-white transition-transform duration-150 hover:bg-emerald-900 motion-reduce:transition-none motion-safe:active:scale-[0.98] ${focus}`}><span>{resource.actionLabel[language]}</span><ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="sr-only"> ({isSpanish ? "Se abre en una pestaña nueva" : "Opens in a new tab"})</span></a>
              <div className="mt-2 min-h-11">{secondary && (secondary.kind === "external" ? <a href={secondary.href} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-emerald-800 underline underline-offset-4 ${focus}`}>{secondary.label[language]}<ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span className="sr-only"> ({isSpanish ? "Se abre en una pestaña nueva" : "Opens in a new tab"})</span></a> : <Link href={secondary.href} className={`inline-flex min-h-11 items-center rounded-lg text-sm font-semibold text-emerald-800 underline underline-offset-4 ${focus}`}>{secondary.label[language]}</Link>)}</div>
            </div>
          </article>;
        })}
      </div>
    </section>
  );
}

export function LicensePlans({ isSpanish }: { isSpanish: boolean }) {
  const language = isSpanish ? "es" : "en";
  const [term, setTerm] = useState<Term>("annual");
  const [currency, setCurrency] = useState<Currency>(isSpanish ? "mxn" : "usd");
  const config = trpc.edTechLicenses.checkoutConfig.useQuery();
  const checkout = trpc.edTechLicenses.createCheckout.useMutation();
  const [prepared, setPrepared] = useState<{ url: string; selection: string } | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const isTest = config.data?.configured && !config.data.liveMode;
  const money = (amount: number) => new Intl.NumberFormat(isSpanish ? "es-MX" : "en-US", { style: "currency", currency: currency.toUpperCase(), maximumFractionDigits: 0 }).format(amount / 100) + ` ${currency.toUpperCase()}`;

  async function prepareCheckout(productId: ProductId, selectedTerm: Term, tier: Tier) {
    const selection = `${productId}:${selectedTerm}:${tier}:${currency}`;
    setOpening(selection);
    setPrepared(null);
    try {
      const result = await checkout.mutateAsync({ productId, term: selectedTerm, tier, currency, origin: window.location.origin, language });
      setPrepared({ url: result.checkoutUrl, selection });
      toast.success(isSpanish ? "Tu enlace de pago seguro está listo." : "Your secure checkout link is ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : (isSpanish ? "No se pudo preparar el pago." : "Unable to prepare checkout."));
    } finally { setOpening(null); }
  }

  const plan = (productId: ProductId, selectedTerm: Term, tier: Tier) => {
    const amount = getEdTechLicensePrice(productId, selectedTerm, tier, currency);
    if (amount === undefined) return null;
    const selection = `${productId}:${selectedTerm}:${tier}:${currency}`;
    const label = tier === "family" ? (isSpanish ? "Licencia familiar · Hasta 4 estudiantes" : "Family license · Up to 4 students") : (isSpanish ? "Licencia individual · 1 estudiante" : "Single-student license · 1 learner");
    return (
      <details key={tier} data-license-plan={selection} className="group rounded-2xl border border-emerald-900/15 bg-[#fcfbf6] text-emerald-950">
        <summary className={`flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold ${focus}`}>
          <span>{label}<span className="mt-1 block text-xs font-normal text-emerald-800">{isSpanish ? "Haz clic para ver el precio" : "Click to see price"}</span></span>
          <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-emerald-900/10 px-4 pb-4 pt-4">
          <p className="text-2xl font-black">{money(amount)}</p>
          <p className="mt-2 text-xs leading-6 text-emerald-950/75">{isSpanish ? `Pago único · ${selectedTerm === "annual" ? "12" : "5"} meses de acceso · Sin renovación automática.` : `One-time payment · ${selectedTerm === "annual" ? "12" : "5"} months of access · No automatic renewal.`}</p>
          {tier === "family" && <p className="mt-1 text-xs leading-6 text-emerald-950/75">{isSpanish ? "Hasta cuatro estudiantes del mismo hogar." : "Up to four learners in the same household."}</p>}
          <Button type="button" disabled={!config.data?.configured || checkout.isPending} onClick={() => prepareCheckout(productId, selectedTerm, tier)} className="mt-4 h-auto min-h-12 w-full whitespace-normal rounded-xl bg-emerald-800 px-4 py-3 text-white hover:bg-emerald-900">
            {opening === selection ? (isSpanish ? "Preparando pago…" : "Preparing checkout…") : isTest ? (isSpanish ? "Preparar pago de prueba" : "Prepare test checkout") : (isSpanish ? "Preparar pago seguro" : "Prepare secure checkout")}
          </Button>
          {prepared?.selection === selection && <a href={prepared.url} target="_blank" rel="noopener noreferrer" className={`mt-3 flex min-h-12 items-center justify-center gap-2 rounded-xl border border-emerald-700 bg-white px-4 py-3 text-center text-sm font-bold text-emerald-900 ${focus}`}>
            {isTest ? (isSpanish ? "Abrir Stripe de prueba" : "Open Stripe test checkout") : (isSpanish ? "Continuar a Stripe" : "Continue to Stripe")}<ExternalLink aria-hidden="true" className="h-4 w-4" />
          </a>}
        </div>
      </details>
    );
  };

  return (
    <section id="license-plans" aria-labelledby="license-plans-title" lang={language} translate="no" className="notranslate mx-auto max-w-7xl scroll-mt-24 px-4 py-12 text-emerald-950 sm:px-6 sm:py-16">
      <section aria-labelledby="enrolled-school-access-title" className="mb-8 rounded-3xl border border-emerald-800/20 bg-emerald-50 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="max-w-2xl"><h2 id="enrolled-school-access-title" className="text-xl font-black">{isSpanish ? "¿Estudias en Universal One? No necesitas pagar." : "A Universal One student? You do not need to pay."}</h2><p className="mt-3 text-sm leading-7 text-emerald-950/80">{isSpanish ? "Typebridge, StarNet Quest y Amoxcalli están incluidos para nuestros estudiantes inscritos. Usa el código escolar de tu docente en lugar de comprar una licencia." : "Typebridge, StarNet Quest and Amoxcalli are included for our enrolled students. Use your teacher’s school code instead of purchasing a license."}</p></div>
        <Link href="/student-software" className={`mt-4 inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-center text-sm font-bold text-white hover:bg-emerald-900 sm:mt-0 ${focus}`}>{isSpanish ? "Entrar con código escolar" : "Enter with school code"}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
      </section>
      <LearningToolsDirectory isSpanish={isSpanish} />
      <div id="homeschool-licenses" tabIndex={-1} className="max-w-3xl scroll-mt-28">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-800">{isSpanish ? "Para familias homeschool" : "For homeschool families"}</p>
        <h2 id="license-plans-title" className="mt-3 text-3xl font-black leading-tight sm:text-4xl">{isSpanish ? "Currículo y licencias para homeschool" : "Homeschool curriculum & licenses"}</h2>
        <p className="mt-4 text-base leading-7 text-emerald-950/80">{isSpanish ? "Complementa tu aprendizaje en casa con Typebridge, StarNet Quest y Amoxcalli. Elige una licencia individual o una licencia familiar para hasta cuatro estudiantes del mismo hogar. Son licencias de software educativo, no una inscripción escolar." : "Build your at-home learning routine with Typebridge, StarNet Quest and Amoxcalli. Choose a single-student license or a family license for up to four students in the same household. These are learning-software licenses, not school enrollment."}</p>
        <p className="mt-4 text-base leading-7 text-emerald-950/80">{isSpanish ? "Selecciona moneda y duración. Haz clic en el nombre de una licencia para mostrar su precio. Estas son las ofertas de licencia UOIA; el equipo coordina la activación en cada plataforma." : "Choose your currency and duration. Click a license name to reveal its price. These are UOIA license offers; the team coordinates activation on each platform."}</p>
      </div>
      <div className="mt-7 flex flex-wrap items-end justify-between gap-5 rounded-2xl border border-emerald-900/10 bg-white p-5">
        <div role="group" aria-label={isSpanish ? "Duración de licencia" : "License duration"} className="flex flex-wrap gap-2">
          {(["annual", "semester"] as const).map(option => <button key={option} type="button" aria-pressed={term === option} onClick={() => { setTerm(option); setPrepared(null); }} className={`min-h-12 rounded-xl border px-5 py-3 text-sm font-bold ${term === option ? "border-emerald-800 bg-emerald-800 text-white" : "border-emerald-900/15 bg-[#f8f5ec] text-emerald-900"} ${focus}`}>
            {option === "annual" ? (isSpanish ? "Anual · 12 meses" : "Annual · 12 months") : (isSpanish ? "Semestral · 5 meses" : "Semester · 5 months")}
          </button>)}
        </div>
        <div className="min-w-0 w-full sm:w-auto">
          <label htmlFor="license-currency" className="mb-2 block text-sm font-bold">{isSpanish ? "Moneda del pago" : "Payment currency"}</label>
          <select id="license-currency" value={currency} onChange={event => { setCurrency(event.target.value as Currency); setPrepared(null); }} className={`w-full min-w-0 max-w-full min-h-12 rounded-xl border border-emerald-900/20 bg-white px-4 py-2 text-base text-emerald-950 ${focus}`}>
            <option value="mxn">MXN · {isSpanish ? "Pesos mexicanos" : "Mexican pesos"}</option><option value="usd">USD · {isSpanish ? "Dólares estadounidenses" : "US dollars"}</option>
          </select>
        </div>
      </div>
      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950" role="status">
        <ShieldCheck className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
        <p className="text-sm leading-7">{config.isLoading ? (isSpanish ? "Verificando disponibilidad del pago seguro…" : "Checking secure checkout availability…") : !config.data?.configured ? (isSpanish ? "El pago en línea aún no está disponible. Puedes consultar precios y contactar al equipo para obtener una licencia." : "Online checkout is not available yet. You can review prices and contact the team about a license.") : isTest ? (isSpanish ? "Modo de prueba de Stripe: este pago no cobra dinero real. Los pagos reales se habilitan después de configurar Stripe en modo activo. La compra de prueba no activa acceso real." : "Stripe test mode: this checkout does not charge real money. Real payments require live Stripe configuration. A test purchase does not activate real access.") : (isSpanish ? "Pago seguro con Stripe. Después de la confirmación, nuestro equipo activará tu acceso y te contactará por correo. La compra no crea automáticamente cuentas en las plataformas." : "Secure Stripe payment. After confirmation, our team activates access and contacts you by email. Purchase does not automatically create accounts on the platforms.")}</p>
      </div>
      <article id="family-curriculum-license" data-curriculum-license="family-bundle" aria-labelledby="family-curriculum-license-title" className="mt-8 grid scroll-mt-28 gap-6 rounded-3xl border border-emerald-900/10 bg-[#eaf1df] p-6 text-emerald-950 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.15em] text-emerald-800">{isSpanish ? "Las tres herramientas · Un paquete" : "All three tools · One bundle"}</p>
          <h3 id="family-curriculum-license-title" className="mt-3 text-3xl font-black">{isSpanish ? "Licencia familiar de currículo homeschool" : "Homeschool curriculum family license"}</h3>
          <p className="mt-2 text-sm font-bold text-emerald-800">All-Access Academy Bundle</p>
          <p className="mt-4 text-sm leading-7">{isSpanish ? "Typebridge, StarNet Quest y Amoxcalli. Licencia anual familiar de 12 meses para hasta cuatro estudiantes del mismo hogar." : "Typebridge, StarNet Quest and Amoxcalli. A 12-month annual family license for up to four learners in the same household."}</p>
          <a href="#individual-tool-licenses" className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-bold text-emerald-800 underline underline-offset-4 ${focus}`}>{isSpanish ? "¿Prefieres herramientas individuales? Compara las licencias abajo" : "Prefer individual tools? Compare licenses below"}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></a>
        </div>
        <div>{plan("bundle", "annual", "family")}</div>
      </article>
      <div id="individual-tool-licenses" className="mt-8 grid scroll-mt-28 gap-5 lg:grid-cols-3">
        {edTechTools.map(tool => <article key={tool.id} id={`license-${tool.id}`} className="min-w-0 scroll-mt-24 rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
          <img src={tool.logo} alt="" aria-hidden="true" className="h-16 w-16 rounded-xl bg-white object-contain p-1" />
          <h3 className="mt-4 text-2xl font-black">{tool.title}</h3>
          <p className="mt-2 text-xs font-bold leading-6 text-emerald-800">{tool.subtitle[language]}</p>
          <p className="mt-3 text-sm leading-7 text-emerald-950/80">{tool.description[language]}</p>
          <ul className="my-5 space-y-2 text-sm leading-6">{tool.details[language].map(detail => <li key={detail} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />{detail}</li>)}</ul>
          <div className="space-y-3">{plan(tool.id, term, "individual")}{plan(tool.id, term, "family")}</div>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-bold">
            <a href={tool.url} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 rounded-lg text-emerald-800 underline underline-offset-4 ${focus}`}>{isSpanish ? "Explorar herramienta" : "Explore tool"}<ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
            <Link href={edTechLicenseHref(tool.id, term)} className={`inline-flex min-h-11 items-center rounded-lg text-emerald-800 underline underline-offset-4 ${focus}`}>{isSpanish ? "Consultar licencia" : "Ask about licensing"}</Link>
          </div>
        </article>)}
      </div>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <section className="rounded-3xl border border-emerald-900/10 bg-white p-6"><Users className="h-6 w-6 text-emerald-800" aria-hidden="true" /><h3 className="mt-3 text-xl font-black">{isSpanish ? "¿Ya estás inscrito? Acceso incluido." : "Already enrolled? Access is included."}</h3><p className="mt-3 text-sm leading-7 text-emerald-950/80">{isSpanish ? "El paquete está incluido sin costo adicional para estudiantes inscritos de Universal One / LIOTA / Worldschool. Antes de comprar, solicita al equipo que verifique y active tu acceso." : "The bundle is included at no additional charge for enrolled Universal One / LIOTA / Worldschool students. Before buying, ask the team to verify and activate your access."}</p><Link href={`${edTechLicenseHref("bundle", "annual")}&request=included-access`} className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg font-bold text-emerald-800 underline underline-offset-4 ${focus}`}>{isSpanish ? "Solicitar mi acceso incluido" : "Request my included access"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></section>
        <section className="rounded-3xl border border-emerald-900/10 bg-white p-6"><h3 className="text-xl font-black">{isSpanish ? "Escuelas y microescuelas · 5 o más estudiantes" : "Schools & micro-schools · 5+ learners"}</h3><p className="mt-3 text-sm leading-7 text-emerald-950/80">{isSpanish ? "Solicita una cotización para tu aula, microescuela o comunidad worldschool. La licencia familiar no cubre aulas ni escuelas." : "Request a quote for your classroom, micro-school or worldschool community. A household family license does not cover classrooms or schools."}</p><Link href={`${edTechLicenseHref("bundle", "annual")}&request=school-quote`} className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg font-bold text-emerald-800 underline underline-offset-4 ${focus}`}>{isSpanish ? "Solicitar cotización escolar" : "Request school quote"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></section>
      </div>
      <p className="mt-6 text-xs leading-6 text-emerald-950/70">{isSpanish ? "Cada plataforma gestiona cuentas y progreso por separado. El equipo confirma las fechas de vigencia y los pasos de activación. Estas licencias no representan inscripción escolar ni garantizan resultados de aprendizaje." : "Each platform manages accounts and progress separately. The team confirms validity dates and activation steps. These licenses are not school enrollment and do not guarantee learning outcomes."}</p>
    </section>
  );
}

export default function LearningSoftware() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const search = useSearch();
  useEffect(() => {
    const old = document.title;
    document.title = `${isSpanish ? "Currículo homeschool y software educativo" : "Homeschool curriculum & learning software"} | Universal One`;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
        if (target.id === "homeschool-licenses") target.focus({ preventScroll: true });
      } else window.scrollTo(0, 0);
    });
    return () => { window.cancelAnimationFrame(frame); document.title = old; };
  }, [isSpanish]);
  return <div className="min-h-screen bg-[#f8f5ec] text-emerald-950"><NavBar /><main lang={language} translate="no" className="notranslate pt-24">
    <header className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <Link href="/student-dashboard" className={`inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-bold text-emerald-800 underline underline-offset-4 ${focus}`}>{isSpanish ? "Volver al panel del estudiante" : "Back to Student Dashboard"}</Link>
      <h1 className="mt-5 max-w-4xl text-4xl font-black leading-tight tracking-tight sm:text-5xl">{isSpanish ? "Currículo homeschool y software educativo." : "Homeschool curriculum & learning software."}</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-emerald-950/80">{isSpanish ? "Typebridge, StarNet Quest, Amoxcalli, Numera, UNI Forex, UNI1 Stars FC y STEAM Arcade: todas tus herramientas y juegos educativos en una misma página. Las licencias de abajo corresponden únicamente a Typebridge, StarNet Quest y Amoxcalli." : "Typebridge, StarNet Quest, Amoxcalli, Numera, UNI Forex, UNI1 Stars FC and STEAM Arcade: all your tools and educational games on one page. The license options below cover only Typebridge, StarNet Quest and Amoxcalli."}</p>
      <a href="#homeschool-licenses" className={`mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-center text-sm font-bold text-white hover:bg-emerald-900 ${focus}`}>
        {isSpanish ? "Ver licencias para homeschool" : "View homeschool curriculum licenses"}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </header>
    {studentArcade && <section aria-labelledby="student-arcade-title" className="mx-auto mt-7 max-w-7xl px-4 sm:px-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-[#eaf1df] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0"><h2 id="student-arcade-title" className="text-xl font-bold">{isSpanish ? "Para estudiantes: juega y aprende" : "For students: play and learn"}</h2>
          <p className="mt-2 text-sm leading-6">{isSpanish ? "Juegos educativos de todo el mundo, listos para jugar." : "Educational games from around the world, ready to play."}</p></div>
        <a href={studentArcade.url} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-center font-bold text-white hover:bg-emerald-900 ${focus}`}>
          <Gamepad2 aria-hidden="true" className="h-5 w-5" />{isSpanish ? "Jugar en STEAM Arcade" : "Play STEAM Arcade"}<ExternalLink aria-hidden="true" className="h-4 w-4" /><span className="sr-only"> ({isSpanish ? "Se abre en una pestaña nueva" : "Opens in a new tab"})</span>
        </a>
      </div>
    </section>}
    {new URLSearchParams(search).get("checkout") === "cancelled" && <p role="status" className="mx-auto mt-6 max-w-7xl rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">{isSpanish ? "Pago cancelado. No se activó ninguna licencia. Puedes elegir otra opción o consultar al equipo." : "Checkout cancelled. No license was activated. You can choose another option or ask the team for help."}</p>}
    <EdTechTimeFeature isSpanish={isSpanish} />
    <LicensePlans isSpanish={isSpanish} />
  </main><Footer /></div>;
}
