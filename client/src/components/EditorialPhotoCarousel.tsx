import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Expand, ExternalLink, ImageOff, Pause, Play, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export type EditorialPhotoSlide = {
  src: string;
  alt: string;
  altEs?: string;
  source?: string;
  en: { title: string; body: string };
  es: { title: string; body: string };
};

type Props = {
  slides: EditorialPhotoSlide[];
  isSpanish: boolean;
  label: string;
  id: string;
  autoPlay?: boolean;
  priority?: boolean;
  className?: string;
};

const SLIDE_DURATION = 6500;

/** One image-first engine; photos remain complete and captions never obscure faces. */
export default function EditorialPhotoCarousel({ slides, isSpanish, label, id, autoPlay = true, priority = false, className = "" }: Props) {
  const [viewportRef, api] = useEmblaCarousel({ loop: true, align: "start", duration: 24 });
  const [activeIndex, setActiveIndex] = useState(0);
  const [manualPaused, setManualPaused] = useState(!autoPlay);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [resumeWhileFocused, setResumeWhileFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [saveData, setSaveData] = useState(false);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const thumbnailsRef = useRef<HTMLDivElement>(null);
  const expandRef = useRef<HTMLButtonElement>(null);
  const elapsedRef = useRef(0);
  const active = slides[activeIndex];
  const text = isSpanish ? active.es : active.en;
  const alt = (slide: EditorialPhotoSlide) => isSpanish ? (slide.altEs ?? slide.alt) : slide.alt;
  const copy = isSpanish ? {
    previous: "Foto anterior", next: "Siguiente foto", select: "Seleccionar foto", go: "Ir a foto", pause: "Pausar presentación", resume: "Reanudar presentación", expand: "Abrir imagen completa", close: "Cerrar galería", source: "Ver publicación original", instruction: "Desliza hacia la izquierda o la derecha para cambiar de foto. También puedes usar las teclas de flecha.", auto: "Presentación automática", paused: "Presentación en pausa", manual: "Explora a tu ritmo", unavailable: "Esta imagen no está disponible. Puedes ver las demás fotos.", full: "Imagen completa", of: "de",
  } : {
    previous: "Previous photo", next: "Next photo", select: "Select photo", go: "Go to photo", pause: "Pause slideshow", resume: "Resume slideshow", expand: "Open full image", close: "Close gallery", source: "View original post", instruction: "Swipe left or right to change photos. You can also use the arrow keys.", auto: "Automatic slideshow", paused: "Slideshow paused", manual: "Explore at your own pace", unavailable: "This image is unavailable. You can still explore the other photos.", full: "Full image", of: "of",
  };
  const controls = "editorial-gallery-control";
  const running = Boolean(api && autoPlay && !manualPaused && !hovered && (!focused || resumeWhileFocused) && !dragging && inView && pageVisible && !reducedMotion && !saveData && !open && loaded[active.src] && !failed[active.src]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    setSaveData(Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData));
    const visibility = () => setPageVisible(document.visibilityState === "visible");
    visibility();
    document.addEventListener("visibilitychange", visibility);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.25), { threshold: [0, 0.25] });
    if (rootRef.current) observer.observe(rootRef.current);
    return () => { query.removeEventListener("change", update); document.removeEventListener("visibilitychange", visibility); observer.disconnect(); };
  }, []);

  const resetProgress = useCallback(() => {
    elapsedRef.current = 0;
    if (progressRef.current) progressRef.current.style.transform = "scaleX(0)";
  }, []);

  useEffect(() => {
    if (!api) return;
    const select = () => { setActiveIndex(api.selectedScrollSnap()); resetProgress(); };
    const pointerDown = () => setDragging(true);
    const pointerUp = () => setDragging(false);
    select();
    api.on("select", select).on("reInit", select).on("pointerDown", pointerDown).on("pointerUp", pointerUp);
    return () => { api.off("select", select).off("reInit", select).off("pointerDown", pointerDown).off("pointerUp", pointerUp); };
  }, [api, resetProgress]);

  useEffect(() => {
    if (!running || !api) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsedRef.current += Math.min(now - last, 100);
      last = now;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${Math.min(elapsedRef.current / SLIDE_DURATION, 1)})`;
      if (elapsedRef.current >= SLIDE_DURATION) { resetProgress(); api.scrollNext(); }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, api, activeIndex, resetProgress]);

  useEffect(() => {
    const strip = thumbnailsRef.current;
    const thumb = strip?.children[activeIndex] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    // Scroll only the thumbnail rail, never the page (important during autoplay).
    const left = thumb.offsetLeft - strip.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2;
    strip.scrollTo({ left, behavior: reducedMotion ? "instant" : "smooth" });
  }, [activeIndex, reducedMotion]);

  const go = (index: number, instant = false) => { resetProgress(); api?.scrollTo(index, instant || reducedMotion); };
  const move = (direction: number, instant = false) => {
    resetProgress();
    if (direction < 0) api?.scrollPrev(instant || reducedMotion); else api?.scrollNext(instant || reducedMotion);
  };
  const keyboard = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); move(event.key === "ArrowLeft" ? -1 : 1, true); }
    if (event.key === "Home" || event.key === "End") { event.preventDefault(); go(event.key === "Home" ? 0 : slides.length - 1, true); }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div ref={rootRef} id={id} lang={isSpanish ? "es" : "en"} translate="no" className={`notranslate editorial-gallery ${className}`} role="region" aria-roledescription="carousel" aria-label={label} aria-describedby={`${id}-instructions`} onKeyDown={keyboard}
        onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => { setFocused(true); setResumeWhileFocused(false); }} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) { setFocused(false); setResumeWhileFocused(false); } }}>
        <p id={`${id}-instructions`} className="sr-only">{copy.instruction}</p>
        <div className="editorial-gallery-heading">
          <span className="editorial-gallery-eyebrow"><span aria-hidden="true" className="editorial-gallery-signal" />{label}</span>
          <span className="editorial-gallery-counter" aria-hidden="true">{String(activeIndex + 1).padStart(2, "0")} <span>/ {String(slides.length).padStart(2, "0")}</span></span>
        </div>
        <div ref={viewportRef} className="editorial-gallery-viewport touch-pan-y">
          <div className="editorial-gallery-track">
            {slides.map((slide, index) => (
              <div key={slide.src} className="editorial-gallery-slide" role="group" aria-roledescription="slide" aria-label={`${index + 1} ${copy.of} ${slides.length}`} aria-hidden={index !== activeIndex}>
                {!failed[slide.src] ? <>
                  <img src={slide.src} alt="" aria-hidden="true" className="editorial-gallery-ambient" loading={priority && index === 0 ? "eager" : "lazy"} decoding="async" />
                  <img src={slide.src} alt={alt(slide)} className="editorial-gallery-photo" width="1200" height="900" loading={priority && index === 0 ? "eager" : "lazy"} fetchPriority={priority && index === 0 ? "high" : "auto"} decoding="async" draggable={false}
                    onLoad={() => setLoaded(current => current[slide.src] ? current : { ...current, [slide.src]: true })} onError={() => setFailed(current => ({ ...current, [slide.src]: true }))} />
                </> : <div className="editorial-gallery-error"><ImageOff aria-hidden="true" /><p>{copy.unavailable}</p></div>}
              </div>
            ))}
          </div>
        </div>
        <div className="editorial-gallery-progress" aria-hidden="true"><span ref={progressRef} /></div>
        <div className="editorial-gallery-caption">
          <div aria-live={running ? "off" : "polite"} aria-atomic="true"><p className="editorial-gallery-title">{text.title}</p><p className="editorial-gallery-body">{text.body}</p></div>
          <button ref={expandRef} type="button" onClick={() => setOpen(true)} className={controls} aria-label={`${copy.expand}: ${text.title}`}><Expand aria-hidden="true" className="h-4 w-4" /></button>
        </div>
        <div className="editorial-gallery-toolbar">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => move(-1)} className={controls} aria-label={copy.previous}><ChevronLeft aria-hidden="true" className="h-5 w-5" /></button>
            <button type="button" onClick={() => move(1)} className={controls} aria-label={copy.next}><ChevronRight aria-hidden="true" className="h-5 w-5" /></button>
            {autoPlay && !reducedMotion && !saveData && <button type="button" onClick={() => { setResumeWhileFocused(manualPaused); setManualPaused(current => !current); }} className={controls} aria-label={manualPaused ? copy.resume : copy.pause} aria-pressed={manualPaused}>{manualPaused ? <Play aria-hidden="true" className="h-4 w-4" /> : <Pause aria-hidden="true" className="h-4 w-4" />}</button>}
          </div>
          <span className="editorial-gallery-mode">{reducedMotion || saveData || !autoPlay ? copy.manual : manualPaused || !running ? copy.paused : copy.auto}</span>
        </div>
        <div ref={thumbnailsRef} className="editorial-gallery-thumbnails" aria-label={copy.select}>
          {slides.map((slide, index) => <button key={slide.src} type="button" onClick={() => go(index)} className="editorial-gallery-thumb" aria-label={`${copy.go} ${index + 1}`} aria-current={index === activeIndex ? "true" : undefined}>
            <img src={slide.src} alt="" loading="lazy" decoding="async" draggable={false} /><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          </button>)}
        </div>
        <div className="editorial-gallery-source-slot">{active.source && <a href={active.source} target="_blank" rel="noopener noreferrer" className="editorial-gallery-source">{copy.source}<ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /><span className="sr-only">{isSpanish ? "(abre en una pestaña nueva)" : "(opens in a new tab)"}</span></a>}</div>
      </div>
      <DialogContent showCloseButton={false} className="notranslate editorial-gallery-dialog" lang={isSpanish ? "es" : "en"} translate="no" onKeyDown={keyboard} onCloseAutoFocus={event => { event.preventDefault(); expandRef.current?.focus(); }}>
        <div className="flex items-start justify-between gap-4"><div><DialogTitle className="text-base font-bold text-white">{text.title}</DialogTitle><DialogDescription className="mt-1 text-sm text-slate-300">{text.body}</DialogDescription></div><DialogClose asChild><button type="button" className={controls} aria-label={copy.close}><X aria-hidden="true" className="h-5 w-5" /></button></DialogClose></div>
        {failed[active.src] ? <p>{copy.unavailable}</p> : <img src={active.src} alt={alt(active)} className="editorial-gallery-full-photo" />}
        <div className="flex items-center justify-between gap-4"><button type="button" onClick={() => move(-1)} className={controls} aria-label={copy.previous}><ChevronLeft aria-hidden="true" className="h-5 w-5" /></button><span className="text-xs text-slate-300">{copy.full} · {activeIndex + 1} {copy.of} {slides.length}</span><button type="button" onClick={() => move(1)} className={controls} aria-label={copy.next}><ChevronRight aria-hidden="true" className="h-5 w-5" /></button></div>
      </DialogContent>
    </Dialog>
  );
}
