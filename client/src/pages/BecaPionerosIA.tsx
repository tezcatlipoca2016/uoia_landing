import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  Check,
  CheckCircle2,
  Clock3,
  Code2,
  GraduationCap,
  Loader2,
  Mic2,
  Palette,
  Play,
  Rocket,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  VolumeX,
  WalletCards,
} from "lucide-react";
import { type FormEvent, useEffect, useMemo, useState } from "react";

const MEDIA = {
  logo: "/manus-storage/uoia_logo_full_e7bcd73a.webp",
  vsl: "/manus-storage/150kfullscholarship_6cb4aab7.mp4",
  violeta: "/manus-storage/WhatsAppImage2026-09-02at3.00.01PM_f7a0669d.jpeg",
  community: "/manus-storage/WhatsAppImage2026-07-16at4.59.48PM_c3854686.jpeg",
  robotics: "/manus-storage/WhatsAppImage2026-06-22at2.58.23PM_61433806.jpeg",
  coding: "/manus-storage/WhatsAppImage2026-06-22at3.05.29PM_407cc74d.jpeg",
  music: "/manus-storage/WhatsAppImage2026-06-23at2.10.38PM_b485865c.jpeg",
  campus: "/manus-storage/WhatsAppImage2026-09-02at2.58.08PM_c28ad0e3.jpeg",
  director: "/manus-storage/WhatsAppImage2026-09-02at2.50.11PM(1)_27d8680c.jpeg",
};

type FormData = {
  parentName: string;
  email: string;
  phone: string;
  childName: string;
  childAge: string;
  city: string;
  motivation: string;
  consent: boolean;
  website: string;
};

const initialForm: FormData = {
  parentName: "",
  email: "",
  phone: "",
  childName: "",
  childAge: "",
  city: "",
  motivation: "",
  consent: false,
  website: "",
};

const valueItems = [
  {
    icon: GraduationCap,
    title: "Un año de colegiatura",
    text: "Los 10 meses académicos con colegiatura cubierta al 100%.",
    tag: "$150,000 MXN",
  },
  {
    icon: BrainCircuit,
    title: "Dominio EdTech diario",
    text: "IA aplicada, programación, diseño 3D y producción de medios digitales.",
    tag: "2 h diarias",
  },
  {
    icon: Mic2,
    title: "Habilidades para la vida",
    text: "Liderazgo, finanzas, oratoria, colaboración y acondicionamiento físico.",
    tag: "4 h de talleres",
  },
  {
    icon: Bot,
    title: "Electivas S.T.E.A.M.",
    text: "Robótica, videojuegos, arte con IA y arquitectura sostenible.",
    tag: "A su elección",
  },
];

const pathItems = [
  { icon: Code2, label: "Programación" },
  { icon: Bot, label: "Robótica" },
  { icon: BrainCircuit, label: "Diseño 3D" },
  { icon: Palette, label: "Arte con IA" },
];

function FieldError({ children }: { children?: string }) {
  return children ? <p className="mt-1 text-xs font-semibold text-red-600">{children}</p> : null;
}

function BrandMark() {
  return (
    <a href="/" className="inline-flex rounded-xl bg-white px-2 py-1 shadow-lg shadow-black/10" aria-label="Universal One International Academy">
      <img src={MEDIA.logo} alt="Universal One International Academy" className="h-11 w-11 rounded-lg object-contain sm:h-12 sm:w-12" />
      <span className="ml-2 hidden self-center text-xs font-black leading-tight tracking-wide text-slate-900 sm:block">
        UNIVERSAL ONE<br /><span className="text-teal-700">INTERNATIONAL ACADEMY</span>
      </span>
    </a>
  );
}

function ScholarshipForm({ compact = false }: { compact?: boolean }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const utm = useMemo(() => {
    const query = new URLSearchParams(window.location.search);
    return {
      utmSource: query.get("utm_source") || undefined,
      utmMedium: query.get("utm_medium") || undefined,
      utmCampaign: query.get("utm_campaign") || undefined,
    };
  }, []);
  const submitLead = trpc.becaPioneros.submit.useMutation({
    onSuccess: () => {
      window.fbq?.("track", "Lead", { content_name: "Beca Pioneros en IA", status: "completed" });
      setSubmitted(true);
      setForm(initialForm);
    },
  });

  const setValue = (key: keyof FormData, value: string | boolean) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  };

  const validateStep = (currentStep: number) => {
    const next: Partial<Record<keyof FormData, string>> = {};
    if (currentStep === 1) {
      if (form.parentName.trim().length < 2) next.parentName = "Escribe tu nombre completo.";
      if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Ingresa un correo válido.";
      if (form.phone.replace(/\D/g, "").length < 8) next.phone = "Ingresa un teléfono válido.";
    } else {
      if (form.childName.trim().length < 2) next.childName = "Escribe el nombre del estudiante.";
      const age = Number(form.childAge);
      if (!Number.isInteger(age) || age < 5 || age > 18) next.childAge = "La edad debe estar entre 5 y 18 años.";
      if (form.city.trim().length < 2) next.city = "Escribe tu ciudad.";
      if (form.motivation.trim().length < 12) next.motivation = "Cuéntanos un poco más (mínimo 12 caracteres).";
      if (!form.consent) next.consent = "Necesitamos tu autorización para contactarte.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!validateStep(2)) return;
    submitLead.mutate({
      parentName: form.parentName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      childName: form.childName.trim(),
      childAge: Number(form.childAge),
      city: form.city.trim(),
      motivation: form.motivation.trim(),
      consent: true,
      website: form.website,
      ...utm,
    });
  };

  if (submitted) {
    return (
      <div className="flex min-h-[430px] flex-col items-center justify-center px-2 text-center" role="status">
        <div className="mb-6 grid h-16 w-16 place-items-center rounded-full bg-lime-300 text-slate-950 shadow-[0_0_0_10px_rgba(190,242,100,.23)]">
          <Check className="h-8 w-8" strokeWidth={3} />
        </div>
        <p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Solicitud recibida</p>
        <h3 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-slate-950">Ya diste el primer paso.</h3>
        <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">Nuestro equipo de Admisiones revisará el perfil y se pondrá en contacto contigo con los siguientes pasos.</p>
        <a href="/ai-academy" className="mt-7 inline-flex items-center gap-2 text-sm font-extrabold text-slate-900 underline decoration-lime-400 decoration-4 underline-offset-4">
          Conocer la Academia de IA <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    );
  }

  const fieldPrefix = compact ? "footer-" : "hero-";
  return (
    <form onSubmit={send} noValidate>
      <input value={form.website} onChange={event => setValue("website", event.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Perfil de 2 minutos</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950">Solicita la beca</h2>
        </div>
        <span className="shrink-0 rounded-full bg-slate-950/5 px-3 py-1 text-xs font-extrabold text-slate-900">Paso {step} de 2</span>
      </div>
      <div className="mb-7 flex gap-2" aria-hidden="true">
        <span className="h-1.5 flex-1 rounded-full bg-lime-400" />
        <span className={`h-1.5 flex-1 rounded-full ${step === 2 ? "bg-lime-400" : "bg-slate-200"}`} />
      </div>

      {step === 1 ? (
        <div className="space-y-4">
          <div>
            <Label htmlFor={`${fieldPrefix}parentName`}>Nombre del padre, madre o tutor</Label>
            <Input id={`${fieldPrefix}parentName`} value={form.parentName} onChange={event => setValue("parentName", event.target.value)} placeholder="Tu nombre completo" className="mt-2 h-12 border-slate-200 bg-white" autoComplete="name" />
            <FieldError>{errors.parentName}</FieldError>
          </div>
          <div>
            <Label htmlFor={`${fieldPrefix}email`}>Correo electrónico</Label>
            <Input id={`${fieldPrefix}email`} type="email" value={form.email} onChange={event => setValue("email", event.target.value)} placeholder="tu@correo.com" className="mt-2 h-12 border-slate-200 bg-white" autoComplete="email" />
            <FieldError>{errors.email}</FieldError>
          </div>
          <div>
            <Label htmlFor={`${fieldPrefix}phone`}>WhatsApp / Teléfono</Label>
            <Input id={`${fieldPrefix}phone`} type="tel" value={form.phone} onChange={event => setValue("phone", event.target.value)} placeholder="999 123 4567" className="mt-2 h-12 border-slate-200 bg-white" autoComplete="tel" />
            <FieldError>{errors.phone}</FieldError>
          </div>
          <Button type="button" onClick={() => validateStep(1) && setStep(2)} className="mt-2 h-14 w-full bg-slate-950 text-base font-extrabold text-white shadow-xl shadow-slate-950/15 hover:bg-slate-800">
            Continuar <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <p className="text-center text-xs text-slate-500">Sin costo · Sin compromiso · Tus datos están protegidos</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-[1fr_92px] gap-3">
            <div>
              <Label htmlFor={`${fieldPrefix}childName`}>Nombre del estudiante</Label>
              <Input id={`${fieldPrefix}childName`} value={form.childName} onChange={event => setValue("childName", event.target.value)} placeholder="Nombre" className="mt-2 h-12 border-slate-200 bg-white" />
              <FieldError>{errors.childName}</FieldError>
            </div>
            <div>
              <Label htmlFor={`${fieldPrefix}childAge`}>Edad</Label>
              <Input id={`${fieldPrefix}childAge`} type="number" min="5" max="18" value={form.childAge} onChange={event => setValue("childAge", event.target.value)} placeholder="12" className="mt-2 h-12 border-slate-200 bg-white" />
              <FieldError>{errors.childAge}</FieldError>
            </div>
          </div>
          <div>
            <Label htmlFor={`${fieldPrefix}city`}>Ciudad</Label>
            <Input id={`${fieldPrefix}city`} value={form.city} onChange={event => setValue("city", event.target.value)} placeholder="Mérida, Yucatán" className="mt-2 h-12 border-slate-200 bg-white" autoComplete="address-level2" />
            <FieldError>{errors.city}</FieldError>
          </div>
          <div>
            <Label htmlFor={`${fieldPrefix}motivation`}>¿Por qué esta oportunidad sería importante para su futuro?</Label>
            <Textarea id={`${fieldPrefix}motivation`} value={form.motivation} onChange={event => setValue("motivation", event.target.value)} placeholder="Cuéntanos brevemente..." className="mt-2 min-h-24 resize-none border-slate-200 bg-white" />
            <FieldError>{errors.motivation}</FieldError>
          </div>
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
            <Checkbox id={`${fieldPrefix}consent`} checked={form.consent} onCheckedChange={checked => setValue("consent", checked === true)} className="mt-0.5" />
            <Label htmlFor={`${fieldPrefix}consent`} className="text-xs font-medium leading-5 text-slate-600">Acepto recibir información sobre la convocatoria y el proceso de admisión.</Label>
          </div>
          <FieldError>{errors.consent}</FieldError>
          {submitLead.error && <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">No pudimos enviar tu solicitud. Intenta de nuevo.</p>}
          <div className="grid grid-cols-[auto_1fr] gap-3">
            <Button type="button" variant="outline" onClick={() => setStep(1)} className="h-14 border-slate-300 bg-white px-5 text-slate-900">Atrás</Button>
            <Button type="submit" disabled={submitLead.isPending} className="h-14 bg-lime-300 text-base font-extrabold text-slate-950 shadow-xl shadow-lime-300/20 hover:bg-lime-200">
              {submitLead.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Rocket className="mr-2 h-5 w-5" />}
              Enviar solicitud
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}

function ApplicationCard() {
  return (
    <div id="solicitud" className="relative z-20 scroll-mt-24 rounded-[28px] border border-white/50 bg-[#faf9f3] p-5 text-slate-950 shadow-[0_30px_90px_rgba(2,20,35,.28)] sm:p-7">
      <div className="absolute -right-3 -top-3 rotate-3 rounded-full bg-lime-300 px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-950 shadow-lg">1 sola beca</div>
      <div className="mb-5 flex items-center gap-3 border-b border-slate-950/10 pb-4">
        <img src={MEDIA.logo} alt="" aria-hidden="true" className="h-12 w-12 rounded-lg bg-white object-contain" />
        <div><p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-700">Convocatoria oficial</p><p className="mt-1 text-xs font-bold text-slate-950">Universal One International Academy</p></div>
      </div>
      <ScholarshipForm />
    </div>
  );
}

export default function BecaPionerosIA() {
  const [scrolled, setScrolled] = useState(false);
  const [showVioletaVideo, setShowVioletaVideo] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Beca Pioneros en IA | Universal One International Academy";
    return () => { document.title = previousTitle; };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToForm = () => document.getElementById("solicitud")?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div id="top" className="min-h-screen overflow-x-hidden bg-[#faf9f3] text-slate-950">
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-200 ${scrolled ? "bg-slate-950/95 py-3 shadow-xl backdrop-blur-xl" : "bg-transparent py-5"}`}>
        <div className="container flex items-center justify-between">
          <BrandMark />
          <button onClick={scrollToForm} className="hidden items-center gap-2 rounded-full bg-lime-300 px-5 py-3 text-sm font-extrabold text-slate-950 transition-transform hover:bg-lime-200 active:scale-[.97] sm:inline-flex">
            Solicitar ahora <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main>
        <section className="relative min-h-[900px] overflow-hidden bg-slate-950 pt-28 text-white lg:min-h-[790px] lg:pt-32">
          <div className="absolute inset-0 opacity-[.16] [background-image:linear-gradient(rgba(255,255,255,.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.18)_1px,transparent_1px)] [background-size:52px_52px]" />
          <div className="absolute -left-32 top-28 h-96 w-96 rounded-full bg-lime-300/10 blur-3xl" />
          <div className="container relative z-10 grid items-center gap-12 pb-20 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
            <div className="relative pt-5">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-lime-300/30 bg-lime-300/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[.16em] text-lime-300">
                <Sparkles className="h-4 w-4" /> Convocatoria 2026 abierta
              </div>
              <p className="mb-3 font-serif text-2xl italic text-white/70">Imagina a tu hija…</p>
              <h1 className="max-w-3xl font-serif text-[clamp(3.25rem,7vw,6.4rem)] font-semibold leading-[.87] tracking-[-.055em]">
                Un año para <span className="text-lime-300">crear</span> su futuro.
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-white/70 sm:text-xl">Una familia recibirá la <strong className="font-extrabold text-white">Beca Pioneros en IA</strong>: un año completo en Universal One International Academy, con la colegiatura cubierta al 100%.</p>
              <div className="mt-8 grid max-w-xl grid-cols-3 gap-3">
                <div className="border-l border-white/20 pl-4"><strong className="block text-2xl font-black text-white">$150K</strong><span className="text-xs text-white/55">valor MXN</span></div>
                <div className="border-l border-white/20 pl-4"><strong className="block text-2xl font-black text-white">10</strong><span className="text-xs text-white/55">meses</span></div>
                <div className="border-l border-white/20 pl-4"><strong className="block text-2xl font-black text-white">$0</strong><span className="text-xs text-white/55">colegiatura</span></div>
              </div>
              <button onClick={scrollToForm} className="mt-9 inline-flex h-14 items-center gap-3 rounded-full bg-lime-300 px-7 text-base font-black text-slate-950 shadow-[0_14px_40px_rgba(190,242,100,.22)] transition-transform hover:bg-lime-200 active:scale-[.97] lg:hidden">
                Quiero solicitar la beca <ArrowRight className="h-5 w-5" />
              </button>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold text-white/70">
                <span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4 text-lime-300" /> Solo 2 minutos</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-lime-300" /> Sin costo para solicitar</span>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[430px]">
              <div className="absolute -inset-5 rounded-[42px] bg-lime-300/15 blur-3xl" />
              <div className="relative overflow-hidden rounded-[32px] border border-white/15 bg-black shadow-[0_35px_100px_rgba(0,0,0,.42)]">
                <video
                  className="aspect-[2/3] w-full object-cover"
                  src={MEDIA.vsl}
                  poster={MEDIA.violeta}
                  autoPlay
                  muted
                  playsInline
                  loop
                  controls
                  preload="metadata"
                  aria-label="Video de presentación de la Beca Pioneros en IA"
                />
                <div className="pointer-events-none absolute inset-x-4 top-4 inline-flex w-fit items-center gap-2 rounded-full bg-slate-950/80 px-3 py-2 text-[10px] font-black uppercase tracking-[.14em] text-white backdrop-blur-md">
                  <VolumeX className="h-3.5 w-3.5 text-lime-300" /> VSL · reproducción sin sonido
                </div>
              </div>
              <p className="mt-4 text-center text-xs font-semibold text-white/55">El video inicia automáticamente sin sonido. Activa el audio en el reproductor para escucharlo.</p>
              <button onClick={scrollToForm} className="mt-4 inline-flex h-14 w-full items-center justify-center gap-3 rounded-full bg-lime-300 px-6 text-base font-black text-slate-950 shadow-[0_14px_40px_rgba(190,242,100,.24)] transition-transform hover:bg-lime-200 active:scale-[.97]">
                Solicitar la beca ahora <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#faf9f3] to-transparent" />
        </section>

        <section className="relative z-20 -mt-1 bg-[#faf9f3] py-8">
          <div className="container">
            <div className="grid overflow-hidden rounded-2xl border border-slate-950/10 bg-white shadow-sm sm:grid-cols-3">
              {[
                [CheckCircle2, "Colegiatura completa", "10 meses cubiertos"],
                [Users, "Una familia", "Un lugar disponible"],
                [ShieldCheck, "Cero riesgo", "Solicitud sin costo"],
              ].map(([Icon, title, sub], index) => (
                <div key={String(title)} className={`flex items-center gap-4 px-6 py-5 ${index > 0 ? "border-t border-slate-950/10 sm:border-l sm:border-t-0" : ""}`}>
                  <Icon className="h-6 w-6 shrink-0 text-emerald-700" />
                  <div><p className="text-sm font-extrabold text-slate-950">{String(title)}</p><p className="text-xs text-slate-500">{String(sub)}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#faf9f3] py-14 sm:py-20">
          <div className="container grid items-center gap-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
            <div className="max-w-lg">
              <p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Da el primer paso</p>
              <h2 className="mt-4 font-serif text-5xl font-semibold leading-[.94] tracking-[-.045em] sm:text-6xl">Asegura su lugar en la convocatoria.</h2>
              <p className="mt-6 text-base leading-7 text-slate-600">Completa el perfil familiar. No tiene costo, no te compromete a inscribirte y permite que Admisiones conozca a tu estudiante.</p>
              <div className="relative mt-8 hidden h-64 overflow-hidden rounded-[26px] lg:block">
                <img src={MEDIA.community} alt="Estudiantes de UOIA compartiendo un momento de comunidad" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
                <p className="absolute bottom-5 left-5 right-5 font-serif text-2xl font-semibold text-white">Una sola familia. Una oportunidad extraordinaria.</p>
              </div>
            </div>
            <ApplicationCard />
          </div>
        </section>

        <section className="bg-white py-20 sm:py-28">
          <div className="container grid items-center gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
            <div>
              <p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">La oferta completa</p>
              <h2 className="mt-4 font-serif text-5xl font-semibold leading-[.95] tracking-[-.04em] sm:text-6xl">Más que una beca.<br /><span className="italic text-emerald-700">Una ventaja real.</span></h2>
              <p className="mt-6 max-w-lg text-base leading-7 text-slate-600">Una experiencia educativa diseñada para que los estudiantes no solo consuman tecnología: la entiendan, la construyan y la usen para resolver problemas.</p>
              <div className="mt-9 inline-flex items-center gap-4 rounded-2xl bg-slate-950 p-5 text-white">
                <WalletCards className="h-8 w-8 text-lime-300" />
                <div><p className="text-2xl font-black">$15,000 al mes</p><p className="text-xs text-white/60">que la familia seleccionada no pagará durante 10 meses</p></div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {valueItems.map((item, index) => (
                <article key={item.title} className={`group rounded-[24px] border border-slate-950/10 bg-white p-6 shadow-sm transition-transform duration-200 hover:-translate-y-1 ${index === 1 || index === 3 ? "sm:translate-y-8" : ""}`}>
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime-300/30 text-emerald-800"><item.icon className="h-6 w-6" /></span>
                    <span className="rounded-full bg-slate-950/5 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-950">{item.tag}</span>
                  </div>
                  <h3 className="mt-7 text-xl font-black tracking-tight text-slate-950">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-slate-950 py-20 text-white sm:py-28">
          <div className="container grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr] lg:gap-20">
            <div className="overflow-hidden rounded-[30px] border border-white/15 bg-black shadow-[0_30px_80px_rgba(0,0,0,.3)]">
              <div className="aspect-video">
                {showVioletaVideo ? (
                  <iframe className="h-full w-full" src="https://www.youtube-nocookie.com/embed/tltA8-vKIRA?autoplay=1&rel=0" title="La historia de Violeta, ganadora de la beca" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
                ) : (
                  <button onClick={() => setShowVioletaVideo(true)} className="group relative h-full w-full overflow-hidden" aria-label="Reproducir la historia de Violeta">
                    <img src={MEDIA.violeta} alt="Violeta, ganadora de la Beca Pioneros en IA del ciclo anterior" className="h-full w-full object-cover object-[center_42%] transition-transform duration-300 group-hover:scale-[1.02]" />
                    <span className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-transparent" />
                    <span className="absolute inset-0 grid place-items-center"><span className="grid h-20 w-20 place-items-center rounded-full bg-lime-300 text-slate-950 shadow-2xl transition-transform duration-200 group-hover:scale-105"><Play className="ml-1 h-8 w-8 fill-current" /></span></span>
                    <span className="absolute bottom-5 left-5 right-5 text-left text-sm font-extrabold text-white">Ver la historia de Violeta · ganadora del ciclo anterior</span>
                  </button>
                )}
              </div>
            </div>
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-lime-300/30 bg-lime-300/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[.16em] text-lime-300"><Trophy className="h-4 w-4" /> Historia real · Ganadora anterior</div>
              <h2 className="mt-6 font-serif text-5xl font-semibold leading-[.94] tracking-[-.045em] sm:text-6xl">Conoce a <span className="italic text-lime-300">Violeta.</span></h2>
              <p className="mt-6 text-lg leading-8 text-white/70">Violeta ganó la beca el ciclo pasado. Hoy es estudiante de tiempo completo en Universal One y este año su hermano menor también se sumó a la comunidad.</p>
              <p className="mt-5 text-sm leading-6 text-white/50">Su historia muestra lo que puede comenzar cuando una familia decide dar el primer paso.</p>
              <button onClick={scrollToForm} className="mt-8 inline-flex h-14 items-center gap-3 rounded-full bg-lime-300 px-7 text-base font-black text-slate-950 transition-transform hover:bg-lime-200 active:scale-[.97]">Quiero participar <ArrowRight className="h-5 w-5" /></button>
            </div>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-28">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Un día diferente</p>
              <h2 className="mt-4 font-serif text-5xl font-semibold tracking-[-.04em] sm:text-6xl">Menos tiempo sentado.<br />Más tiempo creando.</h2>
            </div>
            <div className="mt-14 grid items-center gap-8 lg:grid-cols-[1.2fr_.8fr]">
              <div className="relative overflow-hidden rounded-[30px] bg-slate-950 shadow-2xl">
                <img src={MEDIA.robotics} alt="Estudiantes construyendo un proyecto de robótica en UOIA" className="aspect-video w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white sm:p-9"><p className="font-serif text-3xl font-semibold sm:text-4xl">Aprender haciendo.</p><p className="mt-2 max-w-xl text-sm text-white/70">Tecnología, creatividad y acompañamiento humano en un mismo lugar.</p></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {pathItems.map(item => <div key={item.label} className="rounded-2xl bg-[#faf9f3] p-5"><item.icon className="h-6 w-6 text-emerald-700" /><p className="mt-5 text-sm font-extrabold text-slate-950">{item.label}</p></div>)}
                <div className="col-span-2 rounded-2xl bg-lime-300 p-6 text-slate-950"><Trophy className="h-7 w-7" /><p className="mt-4 font-serif text-3xl font-semibold">El premio no es solo ahorrar.</p><p className="mt-2 text-sm font-semibold opacity-70">Es abrir una puerta que puede cambiar su trayectoria.</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#faf9f3] py-20 sm:py-28">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Nuestra comunidad</p>
              <h2 className="mt-4 font-serif text-5xl font-semibold tracking-[-.04em] sm:text-6xl">Un campus donde las ideas se ponen en práctica.</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600">Estas son experiencias reales de la comunidad Universal One: proyectos, tecnología, música, colaboración y un sentido de pertenencia cada día.</p>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
              <figure className="overflow-hidden rounded-[28px] bg-slate-950 shadow-lg lg:col-span-7"><img src={MEDIA.community} alt="Grupo de estudiantes de Universal One frente a un mural del campus" className="aspect-[4/3] h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]" /></figure>
              <figure className="overflow-hidden rounded-[28px] bg-slate-950 shadow-lg lg:col-span-5"><img src={MEDIA.coding} alt="Estudiante de Universal One trabajando con programación y electrónica" className="aspect-[4/3] h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]" /></figure>
              <figure className="overflow-hidden rounded-[28px] bg-slate-950 shadow-lg lg:col-span-4"><img src={MEDIA.music} alt="Estudiantes compartiendo una actividad de música en UOIA" className="aspect-[4/3] h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]" /></figure>
              <figure className="overflow-hidden rounded-[28px] bg-slate-950 shadow-lg lg:col-span-4"><img src={MEDIA.campus} alt="Estudiantes de Universal One conviviendo en el campus" className="aspect-[4/3] h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]" /></figure>
              <figure className="overflow-hidden rounded-[28px] bg-slate-950 shadow-lg lg:col-span-4"><img src={MEDIA.director} alt="Educador de Universal One frente a un mural del campus" className="aspect-[4/3] h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]" /></figure>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-slate-950 py-20 text-white sm:py-28">
          <div className="absolute inset-0 opacity-[.12] [background-image:linear-gradient(rgba(255,255,255,.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.18)_1px,transparent_1px)] [background-size:52px_52px]" />
          <div className="container relative z-10 grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="text-xs font-black uppercase tracking-[.18em] text-lime-300">El siguiente paso es simple</p>
              <h2 className="mt-4 font-serif text-5xl font-semibold leading-[.95] tracking-[-.04em] sm:text-6xl">Tu oportunidad empieza en <span className="italic text-lime-300">2 minutos.</span></h2>
              <div className="mt-10 space-y-7">
                {[
                  ["01", "Completa el perfil", "Cuéntanos quién es tu estudiante y por qué esta oportunidad importa."],
                  ["02", "Revisión de admisiones", "El equipo revisará cada perfil con atención."],
                  ["03", "Conoce el resultado", "La familia seleccionada recibirá los pasos para activar la beca."],
                ].map(([number, title, text]) => <div key={number} className="flex gap-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-lime-300/40 text-xs font-black text-lime-300">{number}</span><div><h3 className="font-bold text-white">{title}</h3><p className="mt-1 text-sm leading-6 text-white/55">{text}</p></div></div>)}
              </div>
            </div>
            <blockquote className="relative rounded-[30px] border border-white/15 bg-white/[.06] p-8 backdrop-blur-sm sm:p-12"><span className="font-serif text-7xl leading-none text-lime-300">“</span><p className="-mt-4 font-serif text-3xl font-medium leading-tight sm:text-4xl">Imagina a tu hijo sonriendo en el campus, con la mochila llena de libros y un futuro lleno de posibilidades.</p><p className="mt-6 text-sm font-bold uppercase tracking-[.18em] text-white/40">Beca Pioneros en IA</p></blockquote>
          </div>
        </section>

        <section className="bg-[#faf9f3] py-20 sm:py-28">
          <div className="container grid gap-12 lg:grid-cols-[.65fr_1fr] lg:gap-20">
            <div><p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Preguntas frecuentes</p><h2 className="mt-4 font-serif text-5xl font-semibold tracking-[-.04em]">Antes de solicitar.</h2><p className="mt-5 text-sm leading-6 text-slate-600">La solicitud inicial no tiene costo ni obliga a inscribirse.</p></div>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1"><AccordionTrigger>¿Qué cubre la beca de $150,000 MXN?</AccordionTrigger><AccordionContent>Cubre el 100% de la colegiatura durante 10 meses académicos en Universal One International Academy. Otros conceptos, si aplican, se informarán en las bases y durante el proceso de selección.</AccordionContent></AccordionItem>
              <AccordionItem value="item-2"><AccordionTrigger>¿Quién puede solicitarla?</AccordionTrigger><AccordionContent>Familias con estudiantes de 5 a 18 años interesadas en un modelo educativo internacional con IA, aprendizaje adaptativo y experiencias S.T.E.A.M.</AccordionContent></AccordionItem>
              <AccordionItem value="item-3"><AccordionTrigger>¿Solicitar tiene algún costo?</AccordionTrigger><AccordionContent>No. Completar el perfil es gratuito y toma aproximadamente dos minutos. No existe obligación de compra.</AccordionContent></AccordionItem>
              <AccordionItem value="item-4"><AccordionTrigger>¿Cuántas becas se entregarán?</AccordionTrigger><AccordionContent>Esta convocatoria contempla una beca de colegiatura completa para una sola familia. La disponibilidad termina al cerrar el proceso de selección.</AccordionContent></AccordionItem>
              <AccordionItem value="item-5"><AccordionTrigger>¿Dónde está la academia?</AccordionTrigger><AccordionContent>Universal One International Academy está en Conkal, Yucatán, a pocos minutos de Mérida. Admisiones confirmará modalidad, elegibilidad y siguientes pasos.</AccordionContent></AccordionItem>
            </Accordion>
          </div>
        </section>

        <section className="bg-[#faf9f3] px-4 pb-24">
          <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[34px] bg-lime-300 lg:grid-cols-[1.05fr_.95fr]">
            <div className="p-8 sm:p-12 lg:p-16"><p className="text-xs font-black uppercase tracking-[.18em] text-emerald-900">Solo una familia</p><h2 className="mt-4 font-serif text-5xl font-semibold leading-[.92] tracking-[-.05em] text-slate-950 sm:text-6xl">Que el futuro no se quede en “algún día”.</h2><p className="mt-6 max-w-lg text-base font-semibold leading-7 text-slate-950/65">Llena el perfil hoy y asegura la oportunidad de participar antes de que cierre la convocatoria.</p><div className="mt-8 flex flex-wrap gap-4 text-xs font-extrabold text-slate-950/70"><span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Solicitud gratuita</span><span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Menos de 5 minutos</span></div></div>
            <div className="bg-white p-6 sm:p-10"><ScholarshipForm compact /></div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-950/10 bg-[#faf9f3] py-10 pb-24 sm:pb-10">
        <div className="container grid gap-7 text-sm sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="flex items-center gap-4"><img src={MEDIA.logo} alt="Universal One International Academy" className="h-16 w-16 rounded-xl bg-white object-contain" /><div><p className="font-extrabold tracking-wide text-slate-950">UNIVERSAL ONE INTERNATIONAL ACADEMY</p><p className="mt-2 text-xs leading-5 text-slate-500">Calle 18 101, Conkal, Yucatán · admissions@universaloneacademy.com · 990 101 4135</p></div></div>
          <div className="flex flex-wrap gap-5 text-xs font-semibold text-slate-500"><a href="/" className="hover:text-slate-950">Sitio oficial</a><a href="/contact" className="hover:text-slate-950">Contacto</a></div>
          <p className="text-[10px] leading-4 text-slate-400 sm:col-span-2">La beca está sujeta a elegibilidad, proceso de selección y bases oficiales. Cubre exclusivamente la colegiatura indicada durante 10 meses académicos. La solicitud no garantiza la obtención de la beca.</p>
        </div>
      </footer>
      <button onClick={scrollToForm} className="fixed bottom-4 left-4 right-4 z-40 flex h-14 items-center justify-center gap-2 rounded-full bg-lime-300 text-sm font-black text-slate-950 shadow-[0_16px_50px_rgba(2,20,35,.35)] transition-transform hover:bg-lime-200 active:scale-[.97] sm:hidden">Solicitar beca <ArrowRight className="h-5 w-5" /></button>
    </div>
  );
}
