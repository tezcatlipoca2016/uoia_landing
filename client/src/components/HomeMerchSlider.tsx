import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type HomeMerchSliderProps = {
  isSpanish: boolean;
};

const featuredProducts = [
  {
    image: "/manus-storage/liota-black-shirt_372adec6.jpeg",
    alt: "Black LIOTA Institute logo T-shirt",
    brand: "LIOTA",
    nameEn: "LIOTA Logo Tee — Black",
    nameEs: "Playera LIOTA — Negra",
    price: "MX$250",
    kindEn: "T-shirt",
    kindEs: "Playera",
    detailsEn: "A black LIOTA logo tee celebrating language learning and the LIOTA learning community.",
    detailsEs: "Una playera negra con logo LIOTA que celebra el aprendizaje de idiomas y la comunidad LIOTA.",
    accent: "from-cyan-500 to-blue-600",
  },
  {
    image: "/manus-storage/uoia-white-shirt_8ba59fc2.jpeg",
    alt: "White UOIA Knowledge Seeker crest T-shirt",
    brand: "UOIA",
    nameEn: "Knowledge Seeker Tee — White",
    nameEs: "Playera Knowledge Seeker — Blanca",
    price: "MX$250",
    kindEn: "T-shirt",
    kindEs: "Playera",
    detailsEn: "A white UOIA Knowledge Seeker tee featuring the academy crest for learners and families.",
    detailsEs: "Una playera blanca UOIA Knowledge Seeker con el escudo de la academia para estudiantes y familias.",
    accent: "from-teal-500 to-emerald-600",
  },
  {
    image: "/manus-storage/uoia-black-hat_85ad0907.jpeg",
    alt: "Black UOIA Knowledge Seeker crest cap",
    brand: "UOIA",
    nameEn: "Knowledge Seeker Cap — Black",
    nameEs: "Gorra Knowledge Seeker — Negra",
    price: "MX$150",
    kindEn: "Cap",
    kindEs: "Gorra",
    detailsEn: "A black UOIA Knowledge Seeker cap featuring the academy crest for campus days and community events.",
    detailsEs: "Una gorra negra UOIA Knowledge Seeker con el escudo de la academia para el campus y eventos comunitarios.",
    accent: "from-violet-600 to-indigo-700",
  },
];

type FeaturedProduct = (typeof featuredProducts)[number];

export default function HomeMerchSlider({ isSpanish }: HomeMerchSliderProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<FeaturedProduct | null>(null);
  const copy = isSpanish
    ? {
        eyebrow: "LIOTA × UOIA",
        title: "Lleva contigo el espíritu de nuestra comunidad.",
        body: "Una selección de playeras y gorras para estudiantes, familias y Knowledge Seekers.",
        browse: "Ver catálogo completo",
        previous: "Ver productos anteriores",
        next: "Ver más productos",
        priceLabel: "Precio en pesos mexicanos",
        catalog: "Catálogo oficial",
        quickView: "Vista rápida",
        quickViewLabel: "Vista rápida de",
        productDetails: "Detalles del producto",
        availability: "Consulta color, talla y disponibilidad con la academia antes de comprar.",
        checkAvailability: "Consultar disponibilidad",
        closeQuickView: "Cerrar vista rápida",
      }
    : {
        eyebrow: "LIOTA × UOIA",
        title: "Carry the spirit of our community with you.",
        body: "A selection of shirts and caps for learners, families, and Knowledge Seekers.",
        browse: "Browse the full catalogue",
        previous: "View previous products",
        next: "View more products",
        priceLabel: "Price in Mexican pesos",
        catalog: "Official catalogue",
        quickView: "Quick View",
        quickViewLabel: "Quick View for",
        productDetails: "Product details",
        availability: "Please check color, size, and availability with the academy before purchasing.",
        checkAvailability: "Check availability",
        closeQuickView: "Close Quick View",
      };

  const scrollProducts = useCallback((direction: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const step = rail.clientWidth * 0.86;
    const hasReachedEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 16;
    if (direction > 0 && hasReachedEnd) {
      rail.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    rail.scrollBy({ left: direction * step, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (isPaused || quickViewProduct) return;
    const autoplayTimer = window.setInterval(() => scrollProducts(1), 5000);
    return () => window.clearInterval(autoplayTimer);
  }, [isPaused, quickViewProduct, scrollProducts]);

  const resumeOnBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsPaused(false);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-white to-teal-50 py-20 lg:py-24">
      <div className="absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-amber-300/20 blur-3xl" />
      <div className="absolute -right-20 top-10 h-72 w-72 rounded-full bg-teal-300/20 blur-3xl" />
      <div className="container relative z-10">
        <div className="grid gap-8 lg:grid-cols-[0.38fr_0.62fr] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-amber-900"><ShoppingBag className="h-4 w-4" /> {copy.eyebrow}</div>
            <h2 className="mt-5 max-w-md text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl">{copy.title}</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600">{copy.body}</p>
            <Link href="/merch" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-black text-white shadow-lg transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-teal-700 active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">{copy.browse}<ArrowRight className="h-4 w-4" /></Link>
          </div>

          <div className="relative" onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)} onFocusCapture={() => setIsPaused(true)} onBlurCapture={resumeOnBlur}>
            <div className="mb-3 flex items-center justify-between px-1">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">{copy.catalog}</p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => scrollProducts(-1)} aria-label={copy.previous} className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-amber-50 active:scale-95 focus:outline-none focus:ring-2 focus:ring-teal-600 motion-reduce:transform-none motion-reduce:transition-none"><ChevronLeft className="h-4 w-4" /></button>
                <button type="button" onClick={() => scrollProducts(1)} aria-label={copy.next} className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-amber-50 active:scale-95 focus:outline-none focus:ring-2 focus:ring-teal-600 motion-reduce:transform-none motion-reduce:transition-none"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
            <div ref={railRef} className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3 pt-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="region" aria-roledescription="carousel" aria-label={copy.catalog}>
              {featuredProducts.map((product) => (
                <article key={product.nameEn} className="group w-[84%] shrink-0 snap-start overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-xl sm:w-[47%] lg:w-[calc((100%-2rem)/3)] motion-reduce:transform-none motion-reduce:transition-none">
                  <div className="relative aspect-square bg-gradient-to-br from-slate-50 to-slate-200 p-3">
                    <img src={product.image} alt={product.alt} className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.05] motion-reduce:transform-none motion-reduce:transition-none" />
                    <span className={`absolute left-3 top-3 rounded-full bg-gradient-to-r ${product.accent} px-2.5 py-1 text-[10px] font-black tracking-wide text-white shadow-sm`}>{product.brand}</span>
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-teal-700">{isSpanish ? product.kindEs : product.kindEn}</p>
                    <h3 className="mt-1 min-h-10 text-sm font-black leading-tight text-slate-900">{isSpanish ? product.nameEs : product.nameEn}</h3>
                    <div className="mt-3 flex items-end justify-between gap-2"><span className="text-base font-black text-slate-950">{product.price}</span><span className="text-[10px] font-semibold text-slate-500">{copy.priceLabel}</span></div>
                    <button type="button" onClick={() => setQuickViewProduct(product)} aria-label={`${copy.quickViewLabel} ${isSpanish ? product.nameEs : product.nameEn}`} className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-black text-slate-800 transition-[transform,background-color,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-900 active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-teal-600 motion-reduce:transform-none motion-reduce:transition-none">{copy.quickView}</button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Dialog open={Boolean(quickViewProduct)} onOpenChange={(open) => !open && setQuickViewProduct(null)}>
        {quickViewProduct && (
          <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto rounded-3xl border-slate-200 bg-white p-0 text-slate-900 shadow-2xl sm:max-w-xl" aria-describedby="quick-view-description">
            <div className="grid sm:grid-cols-[0.9fr_1.1fr]">
              <div className="bg-gradient-to-br from-slate-50 to-slate-200 p-5 sm:p-6"><img src={quickViewProduct.image} alt={quickViewProduct.alt} className="aspect-square h-full w-full object-contain" /></div>
              <div className="p-6 pr-12 sm:p-7 sm:pr-12">
                <DialogHeader className="text-left">
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-teal-700">{quickViewProduct.brand} · {isSpanish ? quickViewProduct.kindEs : quickViewProduct.kindEn}</p>
                  <DialogTitle className="mt-1 text-2xl font-black leading-tight text-slate-900">{isSpanish ? quickViewProduct.nameEs : quickViewProduct.nameEn}</DialogTitle>
                  <DialogDescription id="quick-view-description" className="mt-3 text-sm leading-relaxed text-slate-600">{isSpanish ? quickViewProduct.detailsEs : quickViewProduct.detailsEn}</DialogDescription>
                </DialogHeader>
                <div className="mt-6 border-y border-slate-100 py-4"><p className="text-xl font-black text-slate-950">{quickViewProduct.price}</p><p className="mt-1 text-xs font-semibold text-slate-500">{copy.priceLabel}</p></div>
                <p className="mt-5 text-xs leading-relaxed text-slate-600">{copy.availability}</p>
                <DialogFooter className="mt-6 sm:justify-start"><Link href="/contact" className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-black text-white transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-teal-700 active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">{copy.checkAvailability}<ArrowRight className="h-4 w-4" /></Link></DialogFooter>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}
