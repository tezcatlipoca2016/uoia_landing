import { useEffect, useId, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import {
  ArrowDownToLine, ArrowUpRight, BookOpen, Check, Copy, FileText,
  Globe2, Instagram, Leaf, Mail, MessageCircle, Presentation, Share2, Video, Youtube,
} from "lucide-react";
import { academyBotanyGuides, academyParentMaterials } from "@shared/academyParentMaterials";
import {
  ACADEMY_PUBLIC_URL, academyDownloadFilename, copyAcademyPublicLink, createAcademyShareLinks,
  downloadAcademyFile, openAcademyFileFallback, shareAcademyPublicLink,
  type AcademyMaterialLanguage,
} from "@/lib/academySharing";

const copy = {
  en: {
    eyebrow: "THE FAMILY RESOURCE DESK",
    heading: "A clearer picture. A conversation worth sharing.",
    intro: "Take the Academy home: explore the family guide, walk through the presentation, or send the public page to someone you trust.",
    files: "Your take-home materials", filesBody: "Choose a file language. Your selection applies to both downloads, without changing the page language.",
    language: "File language", selected: "Selected language:", english: "English", spanish: "Español (México)",
    guide: "The family guide", guideBody: "A PDF to read, save, print, and discuss together.",
    deck: "The Academy presentation", deckBody: "A PowerPoint presentation for your next family conversation.",
    pdf: "Download PDF", pptx: "Download PowerPoint", formatNote: "PDF · easy to read and print", deckNote: "PPTX · opens in PowerPoint or compatible apps",
    downloadNote: "Downloads start when you select a file. If your browser opens a preview, use its download or save option.",
    share: "Pass the possibility along", shareBody: "Share the public Academy page, not private family information. You choose the audience and confirm in your app.",
    native: "Share from your device", nativeFallback: "Share or copy link", copy: "Copy public link", copied: "Link copied",
    email: "Email draft", emailNote: "Email opens a draft in your configured mail app; nothing is sent automatically. To attach the guide, download the PDF first, then add it to the draft.",
    external: "opens a sharing window; review before sending", emailLabel: "opens an email draft",
    manual: "Public Academy link — select and copy", manualHint: "Use Ctrl+C, ⌘C, or your device’s copy option.",
    privacy: "Only the public Academy link is shared. No passwords, student details, or family information are included. Nothing is published automatically.",
    how: "Sharing on a creator platform?", howBody: "These apps need a different approach. Select one for simple, honest instructions.",
    instructions: "How to share on", close: "Close instructions", instructionsLabel: "Show sharing instructions for",
    instagram: "Download the PDF as a reference, then create your own photo or video. Copy the public link into an Instagram message or a Story link sticker, if available. You can also try your device’s share menu if Instagram appears. This page cannot publish an Instagram post or upload a PDF for you.",
    youtube: "Download the guide for reference, then record an original video you have permission to share. Upload that video in YouTube or YouTube Studio, and paste the public Academy link into its description. Review visibility before publishing. A PDF, PowerPoint, or webpage is not a video upload.",
    tiktok: "Download the guide for reference, then record an original video you have permission to share. Upload the video in TikTok and add the public link where your account allows it. Review the audience before posting. A PDF, PowerPoint, or webpage cannot be uploaded as a TikTok video.",
    consent: "Protect children’s privacy: get permission before sharing anyone’s image, voice, or personal story.",
    botany: "Keep curiosity growing", botanyBody: "Explore the Academy’s botany guides together.", botanyLink: "Open guide",
    statusCopied: "Public link copied to clipboard. Nothing has been sent or posted.",
    statusManual: "Automatic copying is unavailable or was denied. Select and copy the public link below.",
    statusHandoff: "Your device handled the sharing request. Sending or publishing is not confirmed here.",
    statusCancelled: "Sharing was cancelled or no share destinations were available. Nothing is confirmed as sent.",
    statusUnavailable: "Device sharing is not available in this browser. Select and copy the public link below.",
    statusFailed: "The share menu could not open. Select and copy the public link below.",
    statusWorking: "Opening your sharing options…",
    statusDownloaded: "Your download has started. Nothing has been shared or published.",
    statusDownloadOpened: "Your browser opened the file instead of saving it. Use its download or save option.",
  },
  es: {
    eyebrow: "RECURSOS PARA TU FAMILIA",
    heading: "Información clara. Una conversación que vale la pena compartir.",
    intro: "Lleva la Academia a casa: conoce la guía para familias, revisa la presentación o envía la página pública a alguien de confianza.",
    files: "Materiales para llevar contigo", filesBody: "Elige el idioma de los archivos. Tu selección se aplica a ambas descargas, sin cambiar el idioma de la página.",
    language: "Idioma de los archivos", selected: "Idioma seleccionado:", english: "English", spanish: "Español (México)",
    guide: "La guía para familias", guideBody: "Un PDF para leer, guardar, imprimir y platicar en familia.",
    deck: "La presentación de la Academia", deckBody: "Una presentación de PowerPoint para tu próxima conversación familiar.",
    pdf: "Descargar PDF", pptx: "Descargar PowerPoint", formatNote: "PDF · fácil de leer e imprimir", deckNote: "PPTX · abre en PowerPoint o aplicaciones compatibles",
    downloadNote: "La descarga comienza al seleccionar un archivo. Si tu navegador abre una vista previa, usa la opción de descargar o guardar.",
    share: "Comparte una nueva posibilidad", shareBody: "Comparte la página pública de la Academia, no información privada de tu familia. Tú eliges con quién y confirmas en tu aplicación.",
    native: "Compartir desde tu dispositivo", nativeFallback: "Compartir o copiar enlace", copy: "Copiar enlace público", copied: "Enlace copiado",
    email: "Borrador de correo", emailNote: "Correo abre un borrador en tu aplicación de correo configurada; no se envía nada automáticamente. Para adjuntar la guía, primero descarga el PDF y después agrégalo al borrador.",
    external: "abre una ventana para compartir; revisa antes de enviar", emailLabel: "abre un borrador de correo",
    manual: "Enlace público de la Academia — selecciona y copia", manualHint: "Usa Ctrl+C, ⌘C o la opción de copiar de tu dispositivo.",
    privacy: "Solo se comparte el enlace público de la Academia. No incluye contraseñas, datos del alumnado ni información familiar. No se publica nada automáticamente.",
    how: "¿Quieres compartir en una plataforma de creadores?", howBody: "Estas aplicaciones requieren otro proceso. Elige una para ver instrucciones claras y sencillas.",
    instructions: "Cómo compartir en", close: "Cerrar instrucciones", instructionsLabel: "Ver instrucciones para compartir en",
    instagram: "Descarga el PDF como referencia y crea tu propia foto o video. Copia el enlace público en un mensaje de Instagram o en el sticker de enlace de una historia, si está disponible. También puedes probar el menú de compartir de tu dispositivo si aparece Instagram. Esta página no puede publicar en Instagram ni subir un PDF por ti.",
    youtube: "Descarga la guía como referencia y graba un video original que tengas permiso de compartir. Súbelo en YouTube o YouTube Studio y pega el enlace público de la Academia en la descripción. Revisa la visibilidad antes de publicarlo. Un PDF, una presentación de PowerPoint o una página web no son un video para subir.",
    tiktok: "Descarga la guía como referencia y graba un video original que tengas permiso de compartir. Súbelo en TikTok y agrega el enlace público donde tu cuenta lo permita. Revisa quién podrá verlo antes de publicar. Un PDF, una presentación de PowerPoint o una página web no se pueden subir como video de TikTok.",
    consent: "Cuida la privacidad de niñas, niños y adolescentes: pide permiso antes de compartir su imagen, voz o historia personal.",
    botany: "Que la curiosidad siga creciendo", botanyBody: "Explora las guías de botánica de la Academia en familia.", botanyLink: "Abrir guía",
    statusCopied: "Enlace público copiado al portapapeles. No se ha enviado ni publicado nada.",
    statusManual: "La copia automática no está disponible o se negó el permiso. Selecciona y copia el enlace público de abajo.",
    statusHandoff: "Tu dispositivo recibió la solicitud para compartir. Aquí no se confirma ningún envío ni publicación.",
    statusCancelled: "Se canceló la acción o no había aplicaciones disponibles para compartir. No se confirma ningún envío.",
    statusUnavailable: "Este navegador no permite compartir desde el dispositivo. Selecciona y copia el enlace público de abajo.",
    statusFailed: "No se pudo abrir el menú para compartir. Selecciona y copia el enlace público de abajo.",
    statusWorking: "Abriendo tus opciones para compartir…",
    statusDownloaded: "Tu descarga ha comenzado. No se ha compartido ni publicado nada.",
    statusDownloadOpened: "Tu navegador abrió el archivo en lugar de guardarlo. Usa su opción de descargar o guardar.",
  },
} as const;

type Status =
  | "idle" | "copied" | "manual" | "handoff" | "cancelled" | "unavailable" | "failed" | "working"
  | "downloaded" | "download-opened";
type CreatorPlatform = "instagram" | "youtube" | "tiktok";
const creatorPlatforms = [
  { id: "instagram", label: "Instagram", icon: Instagram },
  { id: "youtube", label: "YouTube", icon: Youtube },
  { id: "tiktok", label: "TikTok", icon: Video },
] as const;
const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-4";
const action = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${focus}`;

export default function AcademyParentResources({ isSpanish }: { isSpanish: boolean }) {
  const pageLanguage = isSpanish ? "es" : "en";
  const t = copy[pageLanguage];
  // Follow the page language until the visitor explicitly chooses a file language.
  const [chosenLanguage, setChosenLanguage] = useState<AcademyMaterialLanguage | null>(null);
  const fileLanguage = chosenLanguage ?? pageLanguage;
  const materials = academyParentMaterials[fileLanguage];
  const links = createAcademyShareLinks(pageLanguage);
  const [status, setStatus] = useState<Status>("idle");
  const [manual, setManual] = useState(false);
  const [busy, setBusy] = useState(false);
  const [nativeAvailable, setNativeAvailable] = useState(false);
  const [platform, setPlatform] = useState<CreatorPlatform | null>(null);
  const manualRef = useRef<HTMLInputElement>(null);
  const creatorTriggerRefs = useRef<Partial<Record<CreatorPlatform, HTMLButtonElement | null>>>({});
  const instructionsRef = useRef<HTMLDivElement>(null);
  const uniqueId = useId();
  const headingId = `${uniqueId}-heading`;
  const instructionsId = `${uniqueId}-instructions`;
  const manualId = `${uniqueId}-manual`;
  const fileLanguageId = `${uniqueId}-file-language`;

  useEffect(() => { setNativeAvailable(typeof navigator.share === "function"); }, []);
  useEffect(() => {
    if (manual) { manualRef.current?.focus(); manualRef.current?.select(); }
  }, [manual]);
  useEffect(() => { if (platform) instructionsRef.current?.focus(); }, [platform]);

  const revealManual = () => {
    setManual(true);
    // Re-select even when the fallback field was already visible.
    manualRef.current?.focus();
    manualRef.current?.select();
  };
  const copyLink = async () => {
    setBusy(true);
    const result = await copyAcademyPublicLink(navigator.clipboard);
    setStatus(result);
    setManual(result === "manual");
    if (result === "manual") revealManual();
    setBusy(false);
  };
  const nativeShare = async () => {
    setBusy(true);
    setStatus("working");
    const result = await shareAcademyPublicLink(
      typeof navigator.share === "function" ? navigator.share.bind(navigator) : undefined,
      pageLanguage,
    );
    setStatus(result === "handed-off" ? "handoff" : result);
    if (result === "unavailable" || result === "failed") revealManual();
    setBusy(false);
  };
  // The storage redirect drops the anchor's download hint, so fetch the bytes and save them
  // explicitly; if that fails, open the file deliberately instead of hijacking the page.
  const startDownload = async (
    event: ReactMouseEvent<HTMLAnchorElement>,
    kind: "pdf" | "pptx",
  ) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setBusy(true);
    const result = await downloadAcademyFile(materials[kind], academyDownloadFilename(kind, fileLanguage));
    setStatus(result === "downloaded" ? "downloaded" : "download-opened");
    if (result !== "downloaded") openAcademyFileFallback(materials[kind]);
    setBusy(false);
  };
  const closeInstructions = () => {
    const previous = platform;
    setPlatform(null);
    if (previous) creatorTriggerRefs.current[previous]?.focus();
  };
  const statusText = {
    idle: "", copied: t.statusCopied, manual: t.statusManual, handoff: t.statusHandoff,
    cancelled: t.statusCancelled, unavailable: t.statusUnavailable, failed: t.statusFailed,
    working: t.statusWorking, downloaded: t.statusDownloaded, "download-opened": t.statusDownloadOpened,
  }[status];
  const directActions = [
    { label: "WhatsApp", href: links.whatsapp, icon: MessageCircle },
    { label: t.email, href: links.email, icon: Mail },
    { label: "Facebook", href: links.facebook },
    { label: "X", href: links.x },
    { label: "LinkedIn", href: links.linkedin },
    { label: "Pinterest", href: links.pinterest },
  ];

  return (
    <section id="parent-resources" lang={isSpanish ? "es-MX" : "en"} aria-labelledby={headingId} className="scroll-mt-24 overflow-hidden border-y border-emerald-900/10 bg-[#faf7ee] py-16 text-emerald-950 sm:py-24">
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <header className="lg:pt-3">
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-red-700"><span aria-hidden="true" className="h-1.5 w-8 bg-red-700" />{t.eyebrow}</p>
            <h2 id={headingId} className="mt-5 max-w-xl text-3xl font-black leading-[1.12] tracking-tight sm:text-4xl lg:text-5xl">{t.heading}</h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-emerald-950/75">{t.intro}</p>
            <div className="mt-8 rounded-2xl border border-emerald-900/15 bg-emerald-950 p-6 text-[#faf7ee] sm:p-7">
              <Leaf aria-hidden="true" className="h-7 w-7 text-emerald-300" />
              <h3 className="mt-4 text-xl font-bold text-white">{t.botany}</h3>
              <p className="mt-2 text-sm leading-6 text-emerald-100">{t.botanyBody}</p>
              <ul className="mt-5 space-y-2">
                {academyBotanyGuides.map(guide => (
                  <li key={guide.id}>
                    <a href={guide.url} target="_blank" rel="noopener noreferrer" className={`flex min-h-11 items-center justify-between gap-3 rounded-xl border border-white/20 bg-white/5 px-3 py-3 text-sm font-semibold text-white hover:bg-white/10 ${focus} focus-visible:ring-emerald-300`} aria-label={`${t.botanyLink}: ${guide.title[pageLanguage]}`}>
                      <span>{guide.title[pageLanguage]}</span><ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </header>

          <div className="rounded-3xl border border-emerald-900/15 bg-white p-5 shadow-[0_12px_40px_-24px_rgba(6,78,59,0.35)] sm:p-8">
            <div className="flex items-start gap-3"><BookOpen aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 text-red-700" /><div><h3 className="text-2xl font-extrabold tracking-tight">{t.files}</h3><p className="mt-2 text-sm leading-6 text-emerald-950/75">{t.filesBody}</p></div></div>
            <fieldset className="mt-6">
              <legend id={fileLanguageId} className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-900"><Globe2 aria-hidden="true" className="h-4 w-4" />{t.language}</legend>
              <div className="inline-flex rounded-xl border border-emerald-900/20 bg-[#faf7ee] p-1">
                {(["en", "es"] as const).map(language => (
                  <label key={language} className="relative cursor-pointer">
                    <input type="radio" name={`${uniqueId}-download-language`} value={language} checked={fileLanguage === language} onChange={() => setChosenLanguage(language)} className="peer sr-only" aria-label={language === "en" ? t.english : t.spanish} />
                    <span style={fileLanguage === language ? { backgroundColor: "#064e3b", color: "#ffffff" } : undefined} className="flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-emerald-900 peer-checked:bg-emerald-900 peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-emerald-700"><span lang={language === "es" ? "es-MX" : "en"}>{language === "en" ? "EN · English" : "ES · Español"}</span></span>
                  </label>
                ))}
              </div>
              <p aria-live="polite" aria-atomic="true" className="mt-2 text-xs text-emerald-900">{t.selected} <strong>{fileLanguage === "en" ? t.english : t.spanish}</strong></p>
            </fieldset>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <article className="flex flex-col rounded-2xl border border-emerald-900/10 bg-[#faf7ee] p-5">
                <FileText aria-hidden="true" className="h-7 w-7 text-emerald-800" />
                <h4 className="mt-4 text-lg font-extrabold">{t.guide}</h4>
                <p className="mt-2 flex-1 text-sm leading-6 text-emerald-950/75">{t.guideBody}</p>
                <a href={materials.pdf} download hrefLang={fileLanguage} onClick={event => void startDownload(event, "pdf")} className={`${action} mt-5 border-emerald-900 bg-emerald-900 text-white hover:bg-emerald-800`} aria-label={`${t.pdf} — ${fileLanguage === "en" ? t.english : t.spanish}`}><ArrowDownToLine aria-hidden="true" className="h-4 w-4 shrink-0" />{t.pdf}</a>
                <p className="mt-3 text-xs leading-5 text-emerald-950/70">{t.formatNote}</p>
              </article>
              <article className="flex flex-col rounded-2xl border border-red-900/10 bg-[#fff8f5] p-5">
                <Presentation aria-hidden="true" className="h-7 w-7 text-red-700" />
                <h4 className="mt-4 text-lg font-extrabold">{t.deck}</h4>
                <p className="mt-2 flex-1 text-sm leading-6 text-emerald-950/75">{t.deckBody}</p>
                <a href={materials.pptx} download hrefLang={fileLanguage} onClick={event => void startDownload(event, "pptx")} style={{ backgroundColor: "#b91c1c" }} className={`${action} mt-5 border-red-700 bg-red-700 text-white hover:bg-red-800`} aria-label={`${t.pptx} — ${fileLanguage === "en" ? t.english : t.spanish}`}><ArrowDownToLine aria-hidden="true" className="h-4 w-4 shrink-0" />{t.pptx}</a>
                <p className="mt-3 text-xs leading-5 text-emerald-950/70">{t.deckNote}</p>
              </article>
            </div>
            <p className="mt-4 text-xs leading-5 text-emerald-950/70">{t.downloadNote}</p>
          </div>
        </div>

        <div className="mt-10 grid gap-8 rounded-3xl border border-emerald-900/15 bg-white p-5 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <div>
            <h3 className="text-2xl font-extrabold tracking-tight">{t.share}</h3>
            <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-950/75">{t.shareBody}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={nativeShare} disabled={busy} className={`${action} border-emerald-900 bg-emerald-900 text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60`}><Share2 aria-hidden="true" className="h-4 w-4" />{nativeAvailable ? t.native : t.nativeFallback}</button>
              <button type="button" onClick={copyLink} disabled={busy} className={`${action} border-emerald-900/20 bg-[#faf7ee] text-emerald-950 hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-60`}>{status === "copied" ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}{status === "copied" ? t.copied : t.copy}</button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {directActions.map(({ label, href, icon: Icon }) => {
                const email = href.startsWith("mailto:");
                return <a key={label} href={href} target={email ? undefined : "_blank"} rel={email ? undefined : "noopener noreferrer"} aria-label={`${label} — ${email ? t.emailLabel : t.external}`} className={`${action} border-emerald-900/15 bg-white text-emerald-950 hover:border-emerald-700 hover:bg-emerald-50`}>{Icon && <Icon aria-hidden="true" className="h-4 w-4" />}{label}{!email && <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />}</a>;
              })}
            </div>
            <p className="mt-4 text-xs leading-5 text-emerald-950/75">{t.emailNote}</p>
            <p role="status" aria-live="polite" aria-atomic="true" className="mt-3 min-h-5 text-sm font-semibold leading-6 text-emerald-900">{statusText}</p>
            {manual && <div className="mt-3 rounded-xl border border-emerald-700/30 bg-emerald-50 p-4"><label htmlFor={manualId} className="block text-sm font-bold">{t.manual}</label><input ref={manualRef} id={manualId} type="text" readOnly value={ACADEMY_PUBLIC_URL} onFocus={event => event.currentTarget.select()} onClick={event => event.currentTarget.select()} aria-describedby={`${manualId}-hint`} className={`mt-2 w-full min-w-0 rounded-lg border border-emerald-700 bg-white px-3 py-3 text-base text-emerald-950 ${focus}`} /><p id={`${manualId}-hint`} className="mt-2 text-xs leading-5">{t.manualHint}</p></div>}
            <p className="mt-4 border-t border-emerald-900/10 pt-4 text-xs leading-5 text-emerald-950/75">{t.privacy}</p>
          </div>

          <div className="rounded-2xl bg-[#faf7ee] p-5 sm:p-6">
            <h3 className="text-lg font-extrabold">{t.how}</h3>
            <p className="mt-2 text-sm leading-6 text-emerald-950/75">{t.howBody}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {creatorPlatforms.map(({ id, label, icon: Icon }) => <button key={id} ref={node => { creatorTriggerRefs.current[id] = node; }} type="button" aria-expanded={platform === id} aria-controls={instructionsId} aria-label={`${t.instructionsLabel} ${label}`} onClick={() => setPlatform(platform === id ? null : id)} style={platform === id ? { backgroundColor: "#b91c1c", color: "#ffffff" } : undefined} className={`${action} ${platform === id ? "border-red-700 bg-red-700 text-white" : "border-emerald-900/20 bg-white text-emerald-950 hover:border-red-700"}`}><Icon aria-hidden="true" className="h-4 w-4" />{label}</button>)}
            </div>
            <div id={instructionsId} hidden={!platform}>
              {platform && <div ref={instructionsRef} tabIndex={-1} role="region" aria-labelledby={`${instructionsId}-title`} onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); closeInstructions(); } }} className={`mt-5 rounded-xl border border-red-700/20 bg-white p-4 ${focus}`}>
                <h4 id={`${instructionsId}-title`} className="font-extrabold">{t.instructions} {creatorPlatforms.find(item => item.id === platform)?.label}</h4>
                <p className="mt-2 text-sm leading-6 text-emerald-950/80">{t[platform]}</p>
                <div className="mt-4 flex flex-wrap gap-2"><a href={materials.pdf} download hrefLang={fileLanguage} onClick={event => void startDownload(event, "pdf")} className={`${action} border-emerald-900/20 text-emerald-900 hover:bg-emerald-50`}>{t.pdf} · {fileLanguage.toUpperCase()}</a><button type="button" onClick={copyLink} disabled={busy} className={`${action} border-emerald-900/20 text-emerald-900 hover:bg-emerald-50 disabled:opacity-60`}>{t.copy}</button></div>
                <button type="button" onClick={closeInstructions} className={`mt-4 min-h-11 rounded-lg px-2 text-sm font-bold text-red-700 underline underline-offset-4 ${focus}`}>{t.close}</button>
              </div>}
            </div>
            <p className="mt-5 text-xs leading-5 text-emerald-950/75">{t.consent}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
