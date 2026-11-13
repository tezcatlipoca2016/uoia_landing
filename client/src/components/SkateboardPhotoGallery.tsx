import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { skateboardPhotos } from "@/lib/skateboardAcademy";

const controlClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-emerald-900/20 px-4 py-2 text-sm font-semibold hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2";

/** Original supplied class photography; captions and neutral storage paths belong to the catalog. */
export default function SkateboardPhotoGallery({ isSpanish }: { isSpanish: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const language = isSpanish ? "es" : "en";
  const copy = isSpanish ? {
    eyebrow: "La comunidad sobre la tabla",
    intro: "Clases reales. Comunidad real.",
    disclosure: "Momentos originales de nuestras clases: sonrisas, práctica y acompañamiento real del coach.",
    open: "Abrir fotografía", more: "Ver más", less: "Ver menos",
    photo: "Fotografía", of: "de", previous: "Fotografía anterior", next: "Fotografía siguiente", close: "Cerrar",
    help: "Usa las flechas izquierda y derecha para cambiar de fotografía. Pulsa Escape para cerrar.",
  } : {
    eyebrow: "Community on a board",
    intro: "Real classes. Real community.",
    disclosure: "Original moments from our classes: smiles, practice and real coaching support.",
    open: "Open photo", more: "View more", less: "View less",
    photo: "Photo", of: "of", previous: "Previous photo", next: "Next photo", close: "Close",
    help: "Use the left and right arrow keys to change photos. Press Escape to close.",
  };
  const visiblePhotos = expanded ? skateboardPhotos : skateboardPhotos.slice(0, 9);
  const photo = selected === null ? null : skateboardPhotos[selected];
  const move = (direction: number) => setSelected(index => index === null || !skateboardPhotos.length
    ? null : (index + direction + skateboardPhotos.length) % skateboardPhotos.length);

  return (
    <Dialog open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}>
      <section id="skateboard-gallery" aria-labelledby="skateboard-gallery-heading" lang={language} translate="no" className="notranslate scroll-mt-24 bg-[#fbf8f1] py-14 text-emerald-950 sm:py-20">
        <div className="container">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-[#9d3c1e]">{copy.eyebrow}</p>
          <h2 id="skateboard-gallery-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{copy.intro}</h2>
          <p id="skateboard-gallery-disclosure" className="mt-4 max-w-3xl rounded-xl border border-[#b34724]/20 bg-[#fff0e5] px-4 py-3 text-sm leading-6 text-[#82341c]">{copy.disclosure}</p>
          <div id="skateboard-gallery-photos" aria-describedby="skateboard-gallery-disclosure" className="mt-7 columns-1 gap-5 sm:columns-2 lg:columns-3">
            {visiblePhotos.map((item, index) => (
              <figure key={item.src} className="mb-5 break-inside-avoid min-w-0 rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
                <button
                  type="button" aria-haspopup="dialog" aria-label={`${copy.open} ${index + 1}: ${isSpanish ? item.captionEs : item.captionEn}`}
                  className="relative block w-full rounded-t-2xl focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b34724] focus-visible:ring-offset-2"
                  onClick={event => { opener.current = event.currentTarget; setSelected(index); }}
                >
                  <img src={item.src} alt={isSpanish ? item.altEs : item.altEn} width={item.width} height={item.height} loading="lazy" decoding="async" className="block h-auto w-full rounded-t-2xl object-contain" />
                  <span aria-hidden="true" className="absolute bottom-2 right-2 rounded-lg bg-emerald-950/80 p-2 text-white"><Expand className="h-4 w-4" /></span>
                </button>
                <figcaption className="px-4 py-3 text-sm leading-6 text-emerald-950/85">{isSpanish ? item.captionEs : item.captionEn}</figcaption>
              </figure>
            ))}
          </div>
          {skateboardPhotos.length > 9 && (
            <button type="button" aria-expanded={expanded} aria-controls="skateboard-gallery-photos" onClick={() => setExpanded(value => !value)} className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#b34724] px-6 py-3 font-bold text-white hover:bg-[#96391b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b34724] focus-visible:ring-offset-4 motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[.97]">
              {expanded ? copy.less : copy.more}
            </button>
          )}
        </div>
      </section>
      {photo && (
        <DialogContent
          showCloseButton={false} lang={language} translate="no"
          className="notranslate max-h-[90dvh] overflow-y-auto rounded-2xl border-emerald-900/15 bg-[#fbf8f1] p-4 text-emerald-950 sm:max-w-5xl sm:p-6"
          onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus(); }}
          onKeyDown={event => {
            if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              move(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <DialogTitle aria-live="polite" className="text-base leading-6">{copy.photo} {(selected ?? 0) + 1} {copy.of} {skateboardPhotos.length}</DialogTitle>
            <DialogClose asChild><button type="button" className={controlClass}><X aria-hidden="true" className="h-4 w-4" />{copy.close}</button></DialogClose>
          </div>
          <img src={photo.src} alt={isSpanish ? photo.altEs : photo.altEn} width={photo.width} height={photo.height} loading="lazy" decoding="async" className="mx-auto block h-auto max-h-[65dvh] w-auto max-w-full object-contain" />
          <DialogDescription className="text-base leading-7 text-emerald-950/85">{isSpanish ? photo.captionEs : photo.captionEn}</DialogDescription>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" className={controlClass} onClick={() => move(-1)}><ArrowLeft aria-hidden="true" className="h-4 w-4" />{copy.previous}</button>
            <button type="button" className={controlClass} onClick={() => move(1)}>{copy.next}<ArrowRight aria-hidden="true" className="h-4 w-4" /></button>
          </div>
          <p className="text-xs leading-5 text-emerald-950/70">{copy.help}</p>
        </DialogContent>
      )}
    </Dialog>
  );
}
