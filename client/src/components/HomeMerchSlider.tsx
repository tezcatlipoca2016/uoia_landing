import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import { Link } from "wouter";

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
    accent: "from-violet-600 to-indigo-700",
  },
];

export default function HomeMerchSlider({ isSpanish }: HomeMerchSliderProps) {
  const railRef = useRef<HTMLDivElement>(null);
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
      };

  const scrollProducts = (direction: number) => {
    railRef.current?.scrollBy({ left: direction * railRef.current.clientWidth * 0.86, behavior: "smooth" });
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

          <div className="relative">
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
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
