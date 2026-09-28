import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import ParentResourcesCard from "@/components/ParentResourcesCard";
import { BECA_2026_META_PIXEL_ID } from "@/components/MetaPixel";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Bot,
  BrainCircuit,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Code2,
  Download,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Loader2,
  MessageCircle,
  Mic2,
  Palette,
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
  community: "/manus-storage/WhatsAppImage2026-07-16at4.59.48PM_c3854686.jpeg",
  robotics: "/manus-storage/WhatsAppImage2026-06-22at2.58.23PM_61433806.jpeg",
  coding: "/manus-storage/WhatsAppImage2026-06-22at3.05.29PM_407cc74d.jpeg",
  music: "/manus-storage/WhatsAppImage2026-06-23at2.10.38PM_b485865c.jpeg",
  campus: "/manus-storage/WhatsAppImage2026-09-02at2.58.08PM_c28ad0e3.jpeg",
  director: "/manus-storage/WhatsAppImage2026-09-02at2.50.11PM(1)_27d8680c.jpeg",
};

const PARENT_GUIDE_PDF = "/manus-storage/Guia-para-Padres-Universal-One_9650fee7.pdf";
const PARENT_GUIDE_COVER = "/manus-storage/guia-padres-portada_4823f312.webp";

type FormData = {
  parentName: string;
  email: string;
  phone: string;
  referralName: string;
  childName: string;
  childAge: string;
  city: string;
  schoolChallenge: "" | "morning_motivation" | "math_stem" | "academic_challenge" | "languages" | "other";
  motivation: string;
  consent: boolean;
  website: string;
};

const initialForm: FormData = {
  parentName: "",
  email: "",
  phone: "",
  referralName: "",
  childName: "",
  childAge: "",
  city: "",
  schoolChallenge: "",
  motivation: "",
  consent: false,
  website: "",
};

const programExperienceRows = [
  {
    icon: BrainCircuit,
    component: "Núcleo académico adaptativo",
    learning: "Matemáticas, lectura, escritura y práctica guiada que responde al progreso de cada estudiante.",
    approach: "Bloques académicos enfocados de tecnología educativa.",
  },
  {
    icon: Code2,
    component: "Tecnología, IA y creación digital",
    learning: "Programación, robótica, diseño, medios digitales y proyectos creados en equipo.",
    approach: "Exploración práctica S.T.E.A.M. con acompañamiento docente.",
  },
  {
    icon: Mic2,
    component: "Idiomas, comunicación y comunidad",
    learning: "Práctica diaria de idiomas, colaboración, presentaciones y comunicación con propósito.",
    approach: "Aprendizaje internacional que conecta habilidades y confianza.",
  },
  {
    icon: Palette,
    component: "Arte, movimiento y bienestar",
    learning: "Música, artes creativas, movimiento, deporte y espacios de atención plena.",
    approach: "Un ritmo escolar que cuida mente, cuerpo y curiosidad.",
  },
  {
    icon: Globe,
    component: "Rutas internacionales",
    learning: "Una comunidad conectada con experiencias de aprendizaje en Mérida, Dallas y Denver.",
    approach: "Orientación individual para explorar el siguiente paso de cada familia.",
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

function ScholarshipForm({ compact = false }: { compact?: boolean }) {
  const [step, setStep] = useState(1);
  const campaignContext = useMemo(() => {
    const query = new URLSearchParams(window.location.search);
    return {
      utm: {
        utmSource: query.get("utm_source") || undefined,
        utmMedium: query.get("utm_medium") || undefined,
        utmCampaign: query.get("utm_campaign") || undefined,
      },
      referralName: (query.get("ref") || query.get("referral") || query.get("codigo") || "").slice(0, 200),
    };
  }, []);
  const [form, setForm] = useState<FormData>(() => ({ ...initialForm, referralName: campaignContext.referralName }));
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
  const [copiedReferralLink, setCopiedReferralLink] = useState(false);
  const submitLead = trpc.becaPioneros.submit.useMutation({
    onSuccess: ({ leadId }) => {
      window.fbq?.("trackSingle", BECA_2026_META_PIXEL_ID, "Lead", { content_name: "Beca Pioneros en IA", status: "completed" });
      setSubmittedLeadId(leadId ?? null);
      setSubmitted(true);
      setForm({ ...initialForm, referralName: campaignContext.referralName });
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
      if (!Number.isInteger(age) || age < 5 || age > 17) next.childAge = "La edad debe estar entre 5 y 17 años.";
      if (form.city.trim().length < 2) next.city = "Escribe tu ciudad.";
      if (!form.schoolChallenge) next.schoolChallenge = "Elige el desafío principal de tu estudiante.";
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
      schoolChallenge: form.schoolChallenge as Exclude<FormData["schoolChallenge"], "">,
      motivation: form.motivation.trim(),
      referralName: form.referralName.trim() || undefined,
      consent: true,
      website: form.website,
      ...campaignContext.utm,
    });
  };

  const copyReferralLink = async () => {
    if (!submittedLeadId) return;
    const referralLink = `${window.location.origin}/beca2026?ref=${encodeURIComponent(submittedLeadId)}`;
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopiedReferralLink(true);
    } catch {
      window.prompt("Copia y comparte este enlace de referencia:", referralLink);
    }
  };

  if (submitted) {
    return (
      <div className="flex min-h-[430px] flex-col items-center justify-center px-2 text-center" role="status">
        <div className="mb-6 grid h-16 w-16 place-items-center rounded-full bg-lime-300 text-slate-950 shadow-[0_0_0_10px_rgba(190,242,100,.23)]">
          <Check className="h-8 w-8" strokeWidth={3} />
        </div>
        <p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Solicitud de evaluación recibida</p>
        <h3 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-slate-950">Ya diste el primer paso.</h3>
        <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">Nuestro equipo de Admisiones revisará el perfil y se pondrá en contacto contigo para conocer a tu estudiante y compartir los siguientes pasos.</p>
        <div className="mt-7 w-full max-w-md rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-left">
          <div className="flex gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-600 text-white"><Users className="h-4 w-4" /></div>
            <div>
              <p className="text-sm font-extrabold text-emerald-950">Comparte tu enlace de referencia</p>
              <p className="mt-1 text-xs leading-5 text-emerald-800">Invita a otra familia. Su solicitud llegará con tu código de referencia para que Admisiones pueda dar seguimiento.</p>
            </div>
          </div>
          <Button type="button" onClick={copyReferralLink} className="mt-4 h-11 w-full bg-emerald-700 font-extrabold text-white hover:bg-emerald-800">
            {copiedReferralLink ? <Check className="mr-2 h-4 w-4" /> : <Users className="mr-2 h-4 w-4" />}
            {copiedReferralLink ? "Enlace copiado" : "Copiar mi enlace de referencia"}
          </Button>
        </div>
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
          <p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Evaluación en aproximadamente 2 minutos</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950">Conozcamos a tu estudiante</h2>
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
          <div className={campaignContext.referralName && form.referralName === campaignContext.referralName ? "rounded-xl border border-emerald-300 bg-emerald-50/80 p-3 shadow-sm" : ""}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor={`${fieldPrefix}referralName`}>¿Quién te recomendó esta convocatoria? <span className="font-normal text-slate-500">(opcional)</span></Label>
              {campaignContext.referralName && form.referralName === campaignContext.referralName && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-white"><CheckCircle2 className="h-3 w-3" /> Referido aplicado</span>}
            </div>
            <Input id={`${fieldPrefix}referralName`} value={form.referralName} onChange={event => setValue("referralName", event.target.value)} placeholder="Nombre, escuela, organización o código" maxLength={200} className={`mt-2 h-12 bg-white ${campaignContext.referralName && form.referralName === campaignContext.referralName ? "border-emerald-500 ring-2 ring-emerald-200" : "border-slate-200"}`} autoComplete="off" />
            <p className={`mt-1 text-xs ${campaignContext.referralName && form.referralName === campaignContext.referralName ? "text-emerald-800" : "text-slate-500"}`}>{campaignContext.referralName && form.referralName === campaignContext.referralName ? "El enlace de referencia se aplicó correctamente. Puedes editarlo si es necesario." : <>También puedes usar un enlace con <span className="font-semibold">?ref=TuCodigo</span>.</>}</p>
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
              <Input id={`${fieldPrefix}childAge`} type="number" min="5" max="17" value={form.childAge} onChange={event => setValue("childAge", event.target.value)} placeholder="12" className="mt-2 h-12 border-slate-200 bg-white" />
              <FieldError>{errors.childAge}</FieldError>
            </div>
          </div>
          <div>
            <Label htmlFor={`${fieldPrefix}city`}>Ciudad</Label>
            <Input id={`${fieldPrefix}city`} value={form.city} onChange={event => setValue("city", event.target.value)} placeholder="Mérida, Yucatán" className="mt-2 h-12 border-slate-200 bg-white" autoComplete="address-level2" />
            <FieldError>{errors.city}</FieldError>
          </div>
          <fieldset>
            <legend className="text-sm font-medium leading-none">¿Cuál es el mayor desafío de tu estudiante en su escuela actual?</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {[
                ["morning_motivation", "Motivación en las mañanas"],
                ["math_stem", "Matemáticas o S.T.E.M."],
                ["academic_challenge", "Necesita mayor reto académico"],
                ["languages", "Aprendizaje de idiomas"],
                ["other", "Otro desafío"],
              ].map(([value, label]) => (
                <label key={value} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${form.schoolChallenge === value ? "border-emerald-600 bg-emerald-50 text-emerald-950" : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300"}`}>
                  <input type="radio" name={`${fieldPrefix}schoolChallenge`} value={value} checked={form.schoolChallenge === value} onChange={event => setValue("schoolChallenge", event.target.value)} className="accent-emerald-700" />
                  {label}
                </label>
              ))}
            </div>
            <FieldError>{errors.schoolChallenge}</FieldError>
          </fieldset>
          <div>
            <Label htmlFor={`${fieldPrefix}motivation`}>¿Qué esperas que cambie para tu estudiante?</Label>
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
              Enviar solicitud de evaluación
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
      <div className="absolute -right-3 -top-3 rotate-3 rounded-full bg-lime-300 px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-950 shadow-lg">Evaluación individual</div>
      <div className="mb-5 flex items-center gap-3 border-b border-slate-950/10 pb-4">
        <img src={MEDIA.logo} alt="" aria-hidden="true" className="h-12 w-12 rounded-lg bg-white object-contain" />
        <div><p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-700">Admisiones 2026</p><p className="mt-1 text-xs font-bold text-slate-950">Universal One International Academy</p></div>
      </div>
      <ScholarshipForm />
    </div>
  );
}

function VioletaWinnerStory({ onParticipate }: { onParticipate: () => void }) {
  return (
    <section className="relative overflow-hidden bg-slate-950 py-20 text-white sm:py-24">
      <div aria-hidden="true" className="absolute -left-32 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-lime-300/12 blur-3xl" />
      <div aria-hidden="true" className="absolute right-0 top-0 h-52 w-52 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="container relative z-10 grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr] lg:gap-20">
        <div className="relative rounded-[32px] bg-lime-300/15 p-px shadow-[0_30px_90px_rgba(190,242,100,.13)]">
          <div className="overflow-hidden rounded-[31px] border border-lime-200/30 bg-black">
            <div className="aspect-video">
            <iframe className="h-full w-full" src="https://www.youtube.com/embed/tltA8-vKIRA?rel=0&playsinline=1" title="La historia de Violeta, ganadora de la beca" loading="eager" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
            </div>
          </div>
          <div className="pointer-events-none absolute -bottom-3 left-5 inline-flex items-center gap-2 rounded-full border border-lime-200/30 bg-slate-950 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.13em] text-lime-200 shadow-lg sm:left-7">
            <BadgeCheck className="h-4 w-4 text-lime-300" aria-hidden="true" /> Video de historia real
          </div>
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-lime-200/50 bg-lime-300 px-4 py-2 text-xs font-black uppercase tracking-[.14em] text-slate-950 shadow-[0_10px_30px_rgba(190,242,100,.16)]"><BadgeCheck className="h-4 w-4" /> Verified Winner</div>
            <div className="inline-flex items-center gap-2 rounded-full border border-lime-300/30 bg-lime-300/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[.16em] text-lime-300"><Trophy className="h-4 w-4" /> Historia real · Ganadora anterior</div>
          </div>
          <h2 className="mt-6 font-serif text-5xl font-semibold leading-[.94] tracking-[-.045em] sm:text-6xl">Conoce a <span className="italic text-lime-300">Violeta.</span></h2>
          <p className="mt-6 text-lg leading-8 text-white/70">Violeta ganó la beca el ciclo pasado. Hoy es estudiante de tiempo completo en Universal One y este año su hermano menor también se sumó a la comunidad.</p>
          <p className="mt-5 text-sm leading-6 text-white/50">Su historia muestra lo que puede comenzar cuando una familia decide dar el primer paso.</p>
          <button onClick={onParticipate} className="mt-8 inline-flex h-14 items-center gap-3 rounded-full bg-lime-300 px-7 text-base font-black text-slate-950 transition-transform hover:bg-lime-200 active:scale-[.97]">Quiero participar <ArrowRight className="h-5 w-5" /></button>
        </div>
      </div>
    </section>
  );
}

function SuccessStories({ onWatchWinner }: { onWatchWinner: () => void }) {
  return (
    <section className="relative overflow-hidden bg-[#f1f7f0] py-20 sm:py-28">
      <div aria-hidden="true" className="absolute -right-20 top-8 h-72 w-72 rounded-full bg-lime-300/30 blur-3xl" />
      <div className="container relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Historias que puedes comprobar</p>
          <h2 className="mt-4 font-serif text-5xl font-semibold leading-[.95] tracking-[-.04em] text-slate-950 sm:text-6xl">Antes de decidir,<br /><span className="italic text-emerald-700">mira historias reales.</span></h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600">Una beca no promete un resultado para cada familia. Por eso compartimos una historia de ganadora publicada y los espacios oficiales donde puedes conocer más experiencias de nuestra comunidad.</p>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          <article className="flex min-h-[300px] flex-col rounded-[28px] border border-emerald-200 bg-white p-7 shadow-[0_18px_50px_rgba(5,80,60,.10)]">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime-300 text-slate-950"><BadgeCheck className="h-6 w-6" /></span>
            <p className="mt-7 text-xs font-black uppercase tracking-[.15em] text-emerald-700">Ganadora anterior</p>
            <h3 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-950">La historia de Violeta</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">Conoce en video a una ganadora de la convocatoria anterior y escucha su historia directamente.</p>
            <button onClick={onWatchWinner} className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-black text-emerald-800 underline decoration-lime-400 decoration-4 underline-offset-4 hover:text-emerald-950">Ver historia de Violeta <ArrowRight className="h-4 w-4" /></button>
          </article>
          <article className="flex min-h-[300px] flex-col rounded-[28px] border border-slate-950/10 bg-slate-950 p-7 text-white shadow-[0_18px_50px_rgba(2,20,35,.16)]">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-lime-300"><Users className="h-6 w-6" /></span>
            <p className="mt-7 text-xs font-black uppercase tracking-[.15em] text-lime-300">Voces de familias</p>
            <h3 className="mt-3 font-serif text-3xl font-semibold tracking-tight">Recomendaciones públicas</h3>
            <p className="mt-3 text-sm leading-6 text-white/65">Consulta las recomendaciones que las familias han compartido públicamente en el perfil oficial de Universal One.</p>
            <a href="https://www.facebook.com/universaloneacademy/reviews" target="_blank" rel="noreferrer" className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-black text-white underline decoration-lime-300 decoration-4 underline-offset-4 hover:text-lime-200">Leer recomendaciones <ExternalLink className="h-4 w-4" /></a>
          </article>
          <article className="flex min-h-[300px] flex-col rounded-[28px] border border-slate-950/10 bg-white p-7 shadow-[0_18px_50px_rgba(2,20,35,.07)]">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-800"><Sparkles className="h-6 w-6" /></span>
            <p className="mt-7 text-xs font-black uppercase tracking-[.15em] text-emerald-700">Comunidad UOIA</p>
            <h3 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-950">Mira el día a día</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">Explora historias, proyectos y momentos de aprendizaje compartidos desde el canal oficial de la academia.</p>
            <a href="https://www.youtube.com/@universalonemerida" target="_blank" rel="noreferrer" className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-black text-emerald-800 underline decoration-lime-400 decoration-4 underline-offset-4 hover:text-emerald-950">Explorar historias UOIA <ExternalLink className="h-4 w-4" /></a>
          </article>
        </div>
      </div>
    </section>
  );
}

function ParentGuideFeature() {
  return (
    <section id="guia-padres" className="bg-white py-14 sm:py-20">
      <div className="container">
        <div className="grid overflow-hidden rounded-[32px] border border-slate-950/10 bg-[#faf9f3] shadow-[0_24px_70px_rgba(6,29,46,.12)] lg:grid-cols-[1.08fr_.92fr]">
          <div className="relative flex items-center bg-[#edf5f8] p-5 sm:p-9 lg:p-12">
            <div className="absolute left-6 top-6 z-10 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-[10px] font-black uppercase tracking-[.14em] text-slate-950 shadow-sm backdrop-blur">
              <FileText className="h-4 w-4 text-emerald-700" /> PDF en español · 16 páginas
            </div>
            <div className="w-full overflow-hidden rounded-[18px] border border-slate-950/10 bg-white shadow-[0_24px_60px_rgba(6,29,46,.18)]">
              <img src={PARENT_GUIDE_COVER} alt="Portada de la Guía para Padres de Universal One International Academy" className="aspect-video w-full object-cover" loading="lazy" />
            </div>
          </div>
          <div className="relative overflow-hidden bg-slate-950 p-7 text-white sm:p-10 lg:p-12">
            <div aria-hidden="true" className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-lime-300/10 blur-3xl" />
            <div className="relative z-10">
              <p className="text-xs font-black uppercase tracking-[.18em] text-lime-300">Recurso gratuito para padres</p>
              <h2 className="mt-4 font-serif text-4xl font-semibold leading-[.98] tracking-[-.04em] sm:text-5xl">Conoce el modelo antes de tomar una decisión.</h2>
              <p className="mt-5 text-base leading-7 text-white/65">Descarga la guía completa y descubre cómo Universal One combina aprendizaje adaptativo, IA, programación, idiomas y desarrollo integral en una experiencia de alto impacto.</p>
              <div className="mt-7 space-y-3 text-sm font-semibold text-white/80">
                {[
                  "Por qué la educación tradicional ya no prepara para el futuro",
                  "Cómo funciona el motor de aprendizaje de 2 horas",
                  "Qué habilidades, resultados y experiencias desarrolla el programa",
                ].map(item => <div key={item} className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-lime-300" /><span>{item}</span></div>)}
              </div>
              <a href={PARENT_GUIDE_PDF} download="Guia-para-Padres-Universal-One.pdf" data-umami-event="descargar-guia-padres-seccion" className="mt-8 inline-flex h-14 w-full items-center justify-center gap-3 rounded-full bg-lime-300 px-7 text-base font-black text-slate-950 shadow-[0_14px_40px_rgba(190,242,100,.18)] transition-transform hover:bg-lime-200 active:scale-[.97] sm:w-auto">
                <Download className="h-5 w-5" /> Descargar la guía gratuita
              </a>
              <p className="mt-3 text-xs font-semibold text-white/40">PDF en español · descarga inmediata · sin costo</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function BecaWhatsAppButton() {
  const whatsappUrl = "https://wa.me/529901014135?text=Hola%2C%20quiero%20hacer%20una%20pregunta%20sobre%20la%20Beca%20Pioneros%20en%20IA%202026.";

  const trackWhatsAppInquiry = () => {
    window.fbq?.("trackSingle", BECA_2026_META_PIXEL_ID, "Contact", {
      content_name: "Beca Pioneros en IA",
      channel: "WhatsApp",
    });
  };

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noreferrer"
      onClick={trackWhatsAppInquiry}
      aria-label="Hablar por WhatsApp con Admisiones sobre la Beca Pioneros en IA"
      className="fixed bottom-20 right-4 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-black text-white shadow-[0_16px_45px_rgba(37,211,102,.34)] transition-transform hover:bg-[#20bd5b] active:scale-[.97] sm:bottom-6 sm:right-6 sm:px-5"
    >
      <MessageCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">¿Preguntas? Escríbenos</span>
      <span className="sm:hidden">WhatsApp</span>
    </a>
  );
}

export default function BecaPionerosIA() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Beca Pioneros en IA | Universal One International Academy";
    return () => { document.title = previousTitle; };
  }, []);

  const scrollToForm = () => document.getElementById("solicitud")?.scrollIntoView({ behavior: "smooth", block: "center" });
  const scrollToWinner = () => document.getElementById("historia-violeta")?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div id="top" className="min-h-screen overflow-x-hidden bg-[#faf9f3] text-slate-950">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-950/15 bg-lime-300 text-slate-950 shadow-sm">
        <div className="container flex min-h-10 items-center justify-center gap-2 py-2 text-center text-[11px] font-black uppercase tracking-[.08em] sm:text-xs">
          <span>Admisiones ciclo escolar 2026 · quedan 12 espacios de evaluación individualizada</span>
          <button onClick={scrollToForm} className="hidden shrink-0 underline decoration-2 underline-offset-4 hover:text-emerald-900 sm:inline-flex">Solicitar evaluación 1 a 1 <ArrowRight className="ml-1 h-3.5 w-3.5" /></button>
        </div>
      </header>

      <main>
        <section className="relative min-h-[900px] overflow-hidden bg-slate-950 pt-16 text-white lg:min-h-[790px] lg:pt-16">
          <div className="absolute inset-0 opacity-[.16] [background-image:linear-gradient(rgba(255,255,255,.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.18)_1px,transparent_1px)] [background-size:52px_52px]" />
          <div className="absolute -left-32 top-28 h-96 w-96 rounded-full bg-lime-300/10 blur-3xl" />
          <div className="container relative z-10 grid items-center gap-12 pb-20 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
            <div className="relative pt-5">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-lime-300/30 bg-lime-300/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[.16em] text-lime-300">
                <Sparkles className="h-4 w-4" /> Para estudiantes de 5 a 17 años
              </div>
              <p className="mb-3 font-serif text-2xl italic text-white/70">Imagina una mañana diferente…</p>
              <h1 className="max-w-3xl font-serif text-[clamp(3.1rem,6.3vw,5.8rem)] font-semibold leading-[.9] tracking-[-.055em]">
                Que tu hijo quiera <span className="text-lime-300">ir a la escuela.</span>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-white/70 sm:text-xl">Una micro-academia con núcleo académico adaptativo, idiomas diarios y exploración S.T.E.A.M. práctica. Solicita una <strong className="font-extrabold text-white">evaluación individualizada</strong> para conocer la ruta que mejor acompaña a tu estudiante.</p>
              <div className="mt-8 grid max-w-xl grid-cols-3 gap-3">
                <div className="border-l border-white/20 pl-4"><strong className="block text-2xl font-black text-white">$150K</strong><span className="text-xs text-white/55">valor MXN</span></div>
                <div className="border-l border-white/20 pl-4"><strong className="block text-2xl font-black text-white">10</strong><span className="text-xs text-white/55">meses</span></div>
                <div className="border-l border-white/20 pl-4"><strong className="block text-2xl font-black text-white">$0</strong><span className="text-xs text-white/55">colegiatura</span></div>
              </div>
              <button onClick={scrollToForm} className="mt-9 inline-flex h-14 items-center gap-3 rounded-full bg-lime-300 px-7 text-base font-black text-slate-950 shadow-[0_14px_40px_rgba(190,242,100,.22)] transition-transform hover:bg-lime-200 active:scale-[.97] lg:hidden">
                Reclamar evaluación individual <ArrowRight className="h-5 w-5" />
              </button>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold text-white/70">
                <span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4 text-lime-300" /> Toma aproximadamente 2 minutos</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-lime-300" /> Sin costo ni compromiso</span>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[430px]">
              <div className="absolute -inset-5 rounded-[42px] bg-lime-300/15 blur-3xl" />
              <div className="relative overflow-hidden rounded-[32px] border border-white/15 bg-black shadow-[0_35px_100px_rgba(0,0,0,.42)]">
                <video
                  className="aspect-[2/3] w-full object-cover"
                  src={MEDIA.vsl}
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
                Solicitar evaluación ahora <ArrowRight className="h-5 w-5" />
              </button>
              <a href={PARENT_GUIDE_PDF} download="Guia-para-Padres-Universal-One.pdf" data-umami-event="descargar-guia-padres-hero" className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[.08] px-6 text-sm font-black text-white transition-colors hover:bg-white/[.14] active:scale-[.97]">
                <Download className="h-4 w-4 text-lime-300" /> Descargar guía gratuita (PDF)
              </a>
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

        <div id="historia-violeta"><VioletaWinnerStory onParticipate={scrollToForm} /></div>

        <SuccessStories onWatchWinner={scrollToWinner} />

        <ParentGuideFeature />

        <section className="bg-white py-12 sm:py-16">
          <div className="container max-w-5xl"><ParentResourcesCard compact /></div>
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
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Una experiencia completa</p>
              <h2 className="mt-4 font-serif text-5xl font-semibold leading-[.95] tracking-[-.04em] sm:text-6xl">Más que una materia.<br /><span className="italic text-emerald-700">Una ruta de crecimiento.</span></h2>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600">La evaluación individualizada ayuda a descubrir qué combinación de apoyos, proyectos y experiencias puede acompañar mejor a tu estudiante.</p>
            </div>
            <div className="mt-12 overflow-hidden rounded-[28px] border border-slate-950/10 bg-white shadow-xl shadow-slate-950/5">
              <div className="hidden grid-cols-[.7fr_1fr_.9fr] gap-6 bg-slate-950 px-7 py-5 text-xs font-black uppercase tracking-[.14em] text-white/70 md:grid">
                <span>Componente</span><span>Lo que explora y desarrolla</span><span>Cómo se acompaña</span>
              </div>
              {programExperienceRows.map((item, index) => (
                <article key={item.component} className={`grid gap-4 px-5 py-6 md:grid-cols-[.7fr_1fr_.9fr] md:gap-6 md:px-7 ${index > 0 ? "border-t border-slate-950/10" : ""}`}>
                  <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime-300/30 text-emerald-800"><item.icon className="h-5 w-5" /></span><h3 className="pt-1 text-base font-black tracking-tight text-slate-950">{item.component}</h3></div>
                  <p className="text-sm leading-6 text-slate-600">{item.learning}</p>
                  <p className="text-sm font-semibold leading-6 text-emerald-800">{item.approach}</p>
                </article>
              ))}
            </div>
            <div className="mt-8 flex flex-col items-center justify-between gap-5 rounded-2xl bg-slate-950 p-6 text-white sm:flex-row">
              <div className="flex items-center gap-4"><WalletCards className="h-8 w-8 text-lime-300" /><p className="text-sm leading-6 text-white/70">La Beca Pioneros cubre la colegiatura completa por 10 meses para una familia seleccionada.</p></div>
              <button onClick={scrollToForm} className="shrink-0 rounded-full bg-lime-300 px-5 py-3 text-sm font-black text-slate-950 hover:bg-lime-200">Solicitar evaluación</button>
            </div>
          </div>
        </section>

        <section className="bg-[#f1f7f0] py-20 sm:py-28">
          <div className="container grid items-center gap-10 lg:grid-cols-[.95fr_1.05fr] lg:gap-20">
            <div className="relative overflow-hidden rounded-[30px] bg-slate-950 shadow-2xl"><img src={MEDIA.campus} alt="Comunidad de estudiantes de Universal One" className="aspect-[4/3] h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" /><p className="absolute bottom-7 left-7 right-7 font-serif text-3xl font-semibold leading-tight text-white">Mérida, Dallas y Denver: una comunidad de aprendizaje conectada.</p></div>
            <div>
              <p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Mirada internacional</p>
              <h2 className="mt-4 font-serif text-5xl font-semibold leading-[.95] tracking-[-.04em] sm:text-6xl">Explora una ruta hacia <span className="italic text-emerald-700">Dallas y Denver.</span></h2>
              <p className="mt-6 text-base leading-7 text-slate-600">Para familias que planean a futuro, UOIA puede orientar conversaciones sobre experiencias de aprendizaje y preparación para transiciones educativas en Dallas y Denver. Cada posibilidad se revisa de forma individual durante el proceso de admisión.</p>
              <div className="mt-8 flex flex-wrap gap-3 text-sm font-bold text-slate-700"><span className="rounded-full bg-white px-4 py-2 shadow-sm">Plan personalizado</span><span className="rounded-full bg-white px-4 py-2 shadow-sm">Comunidad internacional</span><span className="rounded-full bg-white px-4 py-2 shadow-sm">Orientación familiar</span></div>
              <button onClick={scrollToForm} className="mt-8 inline-flex h-14 items-center gap-3 rounded-full bg-slate-950 px-7 text-base font-black text-white hover:bg-slate-800">Hablar sobre la ruta de mi hijo <ArrowRight className="h-5 w-5" /></button>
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
          <div className="container relative z-10">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-black uppercase tracking-[.18em] text-lime-300">Así funciona la convocatoria</p>
              <h2 className="mt-4 font-serif text-5xl font-semibold leading-[.95] tracking-[-.04em] sm:text-6xl">Tres pasos para participar y <span className="italic text-lime-300">seguir informado.</span></h2>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/60">Completa tu perfil, conoce el programa y mantente atento al mensaje oficial de Admisiones.</p>
            </div>
            <div className="mt-12 grid gap-4 lg:grid-cols-3">
              {[
                [ClipboardList, "01", "Llena el formulario", "Completa el perfil familiar con los datos de tu estudiante. Toma menos de 5 minutos y no tiene costo."],
                [BookOpen, "02", "Conoce el programa", "Explora esta página y descarga la guía y media kit para entender el modelo, las materias y la experiencia de Universal One."],
                [MessageCircle, "03", "Espera el mensaje de WhatsApp", "El equipo de Admisiones compartirá los siguientes pasos y la información oficial de la convocatoria."],
              ].map(([Icon, number, title, text]) => (
                <article key={String(number)} className="relative overflow-hidden rounded-[26px] border border-white/12 bg-white/[.06] p-6 backdrop-blur-sm sm:p-8">
                  <div className="flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime-300 text-slate-950"><Icon className="h-6 w-6" /></span><span className="font-serif text-4xl font-semibold text-white/15">{String(number)}</span></div>
                  <h3 className="mt-7 text-xl font-black text-white">{String(title)}</h3>
                  <p className="mt-3 text-sm leading-6 text-white/55">{String(text)}</p>
                  {number === "02" && <a href={PARENT_GUIDE_PDF} download="Guia-para-Padres-Universal-One.pdf" data-umami-event="descargar-guia-padres-pasos" className="mt-6 inline-flex items-center gap-2 text-sm font-black text-lime-300 underline decoration-lime-300/40 underline-offset-4"><Download className="h-4 w-4" /> Descargar guía ahora</a>}
                </article>
              ))}
            </div>
            <div className="mt-6 overflow-hidden rounded-[28px] bg-lime-300 text-slate-950 lg:grid lg:grid-cols-[.72fr_1.28fr]">
              <div className="p-7 sm:p-10 lg:p-12">
                <p className="text-[10px] font-black uppercase tracking-[.18em] text-emerald-900">Una oportunidad adicional</p>
                <h3 className="mt-4 font-serif text-4xl font-semibold leading-none tracking-[-.04em] sm:text-5xl">Oferta de segundo lugar para clases sabatinas.</h3>
                <p className="mt-5 text-sm font-semibold leading-6 text-slate-950/65">Las familias no seleccionadas para la beca principal pueden recibir una invitación para calificar a una oferta de beca parcial en el programa sabatino de nivelación y aceleración.</p>
              </div>
              <div className="bg-white p-7 sm:p-10 lg:p-12">
                <div className="flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-950 text-lime-300"><Clock3 className="h-6 w-6" /></span><div><p className="text-lg font-black text-slate-950">2 horas cada sábado</p><p className="mt-1 text-sm leading-6 text-slate-600">Acompañamiento para recuperar bases, ponerse al día y avanzar en materias troncales y habilidades del futuro.</p></div></div>
                <div className="mt-7 flex flex-wrap gap-2">{["Materias troncales", "Herramientas de IA", "Inglés", "Programación", "Diseño de videojuegos", "Arte", "Ciencias", "Edición de video"].map(item => <span key={item} className="rounded-full bg-[#faf9f3] px-3 py-2 text-xs font-bold text-slate-950">{item}</span>)}</div>
                <p className="mt-6 text-[10px] font-semibold leading-5 text-slate-400">La oferta de segundo lugar está sujeta a elegibilidad, disponibilidad, modalidad y bases comunicadas por Admisiones.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#faf9f3] py-20 sm:py-28">
          <div className="container grid gap-12 lg:grid-cols-[.65fr_1fr] lg:gap-20">
            <div><p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Preguntas frecuentes</p><h2 className="mt-4 font-serif text-5xl font-semibold tracking-[-.04em]">Antes de solicitar.</h2><p className="mt-5 text-sm leading-6 text-slate-600">La solicitud inicial no tiene costo ni obliga a inscribirse.</p></div>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1"><AccordionTrigger>¿Qué cubre la beca de $150,000 MXN?</AccordionTrigger><AccordionContent>Cubre el 100% de la colegiatura durante 10 meses académicos en Universal One International Academy. Otros conceptos, si aplican, se informarán en las bases y durante el proceso de selección.</AccordionContent></AccordionItem>
              <AccordionItem value="item-2"><AccordionTrigger>¿Quién puede solicitar una evaluación?</AccordionTrigger><AccordionContent>Familias con estudiantes de 5 a 17 años interesadas en un modelo educativo internacional con aprendizaje adaptativo, idiomas diarios y experiencias S.T.E.A.M.</AccordionContent></AccordionItem>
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
      <BecaWhatsAppButton />
      <button onClick={scrollToForm} className="fixed bottom-4 left-4 right-4 z-40 flex h-14 items-center justify-center gap-2 rounded-full bg-lime-300 text-sm font-black text-slate-950 shadow-[0_16px_50px_rgba(2,20,35,.35)] transition-transform hover:bg-lime-200 active:scale-[.97] sm:hidden">Solicitar beca <ArrowRight className="h-5 w-5" /></button>
    </div>
  );
}
