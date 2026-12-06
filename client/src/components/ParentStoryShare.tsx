import { useEffect, useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { parentStoryUrl } from "@shared/parentStories";

export default function ParentStoryShare({ slug, title, start }: { slug?: string; title: string; start?: number }) {
  const { language } = useLanguage();
  const es = language === "es";
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const url = parentStoryUrl(slug, start);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 3500);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setManual(false);
    } catch {
      setManual(true);
    }
  };
  return <div data-parent-story-share={slug ?? "all"} className="relative">
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={copy} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 transition-colors hover:border-teal-600 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {copied ? (es ? "Enlace copiado" : "Link copied") : (es ? "Copiar enlace" : "Copy link")}
      </button>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600" aria-label={es ? `Compartir ${title} por WhatsApp` : `Share ${title} on WhatsApp`}><MessageCircle className="h-4 w-4" />WhatsApp</a>
    </div>
    <span role="status" className="sr-only">{copied ? (es ? "Enlace copiado al portapapeles" : "Link copied to clipboard") : ""}</span>
    {manual && <label className="mt-3 block text-xs font-semibold text-slate-700">{es ? "Selecciona y copia este enlace:" : "Select and copy this link:"}<input readOnly value={url} onFocus={event => event.target.select()} className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white p-2 font-normal text-slate-900" /></label>}
  </div>;
}
