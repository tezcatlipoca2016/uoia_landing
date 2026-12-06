import { Expand, ExternalLink, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { learningSoftwareDirectory } from "@/lib/learningSoftwareDirectory";
import {
  softwareScreenshots,
  type SoftwareScreenshotId,
} from "@/lib/softwareScreenshots";
import { cn } from "@/lib/utils";

interface SoftwareScreenshotPreviewProps {
  toolId: string;
  isSpanish: boolean;
  className?: string;
}

/** A real software capture, shared by the homepage and the learning directory. */
export default function SoftwareScreenshotPreview({
  toolId,
  isSpanish,
  className,
}: SoftwareScreenshotPreviewProps) {
  const screenshot = Object.prototype.hasOwnProperty.call(
    softwareScreenshots,
    toolId
  )
    ? softwareScreenshots[toolId as SoftwareScreenshotId]
    : undefined;
  const tool = learningSoftwareDirectory.find(entry => entry.id === toolId);
  if (!screenshot?.url || !tool) return null;

  const language = isSpanish ? "es" : "en";
  const name = screenshot.name[language];
  const copy = isSpanish
    ? {
        preview: "Vista del software",
        expand: "Ver en pantalla completa",
        heading: `Conoce ${name} por dentro`,
        close: "Cerrar vista previa",
        visit: `Abrir ${name}`,
        newTab: "Se abre en una pestaña nueva",
      }
    : {
        preview: "Software preview",
        expand: "View full screen",
        heading: `Inside ${name}`,
        close: "Close preview",
        visit: `Open ${name}`,
        newTab: "Opens in a new tab",
      };
  const controlClass =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700";

  return (
    <Dialog>
      <figure
        data-software-screenshot={toolId}
        lang={language}
        translate="no"
        className={cn("notranslate min-w-0", className)}
      >
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label={`${copy.expand}: ${name}`}
            className="group block w-full overflow-hidden rounded-2xl border border-emerald-900/15 bg-white text-left shadow-[0_8px_24px_-14px_rgba(6,78,59,.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 motion-safe:transition-shadow motion-safe:duration-150 hover:shadow-md"
          >
            <span
              aria-hidden="true"
              className="flex items-center gap-1.5 border-b border-emerald-900/10 bg-[#f3f5ef] px-3 py-2.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-800/30" />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-800/20" />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-800/10" />
              <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-900/70">
                {copy.preview}
              </span>
            </span>
            <span
              data-screenshot-frame
              className="block aspect-[6/5] w-full bg-[#edf1e9]"
            >
              <img
                src={screenshot.url}
                alt={screenshot.alt[language]}
                loading="lazy"
                decoding="async"
                className="block h-full w-full object-contain"
              />
            </span>
            <span
              aria-hidden="true"
              className="flex min-h-11 items-center justify-between gap-3 border-t border-emerald-900/10 bg-white px-3 py-2 text-xs font-bold text-emerald-800 group-hover:bg-emerald-50"
            >
              <span>{copy.expand}</span>
              <Expand className="h-4 w-4 shrink-0" />
            </span>
          </button>
        </DialogTrigger>
        <figcaption className="mt-3 text-xs leading-5 text-emerald-950/75">
          {screenshot.caption[language]}
        </figcaption>
      </figure>
      <DialogContent
        showCloseButton={false}
        lang={language}
        translate="no"
        className="notranslate top-0 left-0 grid h-dvh w-screen max-w-none translate-x-0 translate-y-0 grid-rows-[auto_minmax(0,1fr)_auto] gap-4 overflow-y-auto rounded-none border-0 bg-[#f8f5ec] p-4 text-emerald-950 sm:max-w-none sm:p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <DialogTitle className="text-lg font-black leading-tight sm:text-2xl">
            {copy.heading}
          </DialogTitle>
          <DialogClose asChild>
            <button
              type="button"
              className={cn(
                controlClass,
                "shrink-0 border border-emerald-900/20 bg-white hover:bg-emerald-50"
              )}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>{copy.close}</span>
            </button>
          </DialogClose>
        </div>
        <div className="min-h-0 rounded-xl border border-emerald-900/10 bg-[#edf1e9] p-1 sm:p-3">
          <img
            src={screenshot.url}
            alt={screenshot.alt[language]}
            decoding="async"
            className="block h-full w-full object-contain"
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <DialogDescription className="max-w-3xl text-sm leading-6 text-emerald-950/80">
            {screenshot.caption[language]}
          </DialogDescription>
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              controlClass,
              "shrink-0 bg-emerald-800 text-white hover:bg-emerald-900"
            )}
          >
            {copy.visit}
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only"> ({copy.newTab})</span>
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
