import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, Glasses, Loader2, Minus, Plus, Shirt, ShoppingBag, Sparkles } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

type MerchProduct = {
  id: string;
  kind: "shirt" | "hat" | "book";
  brand: "LIOTA" | "UOIA";
  titleEn: string;
  titleEs: string;
  descriptionEn: string;
  descriptionEs: string;
  price: number;
  image: string;
  alt: string;
  altEs: string;
  tone: string;
};

const products: MerchProduct[] = [
  {
    kind: "shirt",
    brand: "LIOTA",
    titleEn: "LIOTA Institute Logo Tee — Black",
    id: "liota-black-shirt",
    titleEs: "Playera con logo LIOTA Institute — Negra",
    descriptionEn: "Black cotton-style logo tee featuring the LIOTA Institute mark.",
    descriptionEs: "Playera negra con estilo de algodón y el logo de LIOTA Institute.",
    price: 250,
    image: "/manus-storage/liota-black-shirt_372adec6.jpeg",
    alt: "Black LIOTA Institute logo T-shirt",
    altEs: "Playera negra con el logo de LIOTA Institute",
    tone: "from-slate-900 to-slate-700",
  },
  {
    kind: "shirt",
    brand: "LIOTA",
    titleEn: "LIOTA Institute Logo Tee — White",
    id: "liota-white-shirt",
    titleEs: "Playera con logo LIOTA Institute — Blanca",
    descriptionEn: "White logo tee for learners, educators, and the LIOTA community.",
    descriptionEs: "Playera blanca con logo para estudiantes, educadores y la comunidad LIOTA.",
    price: 250,
    image: "/manus-storage/liota-white-shirt_e3e98ab4.jpeg",
    alt: "White LIOTA Institute logo T-shirt",
    altEs: "Playera blanca con el logo de LIOTA Institute",
    tone: "from-sky-500 to-cyan-500",
  },
  {
    kind: "hat",
    brand: "LIOTA",
    titleEn: "LIOTA Institute Cap — White",
    id: "liota-white-hat",
    titleEs: "Gorra LIOTA Institute — Blanca",
    descriptionEn: "A white cap featuring the LIOTA Institute multilingual mark.",
    descriptionEs: "Gorra blanca con el emblema multilingüe de LIOTA Institute.",
    price: 150,
    image: "/manus-storage/liota-white-hat_4270b7d3.jpeg",
    alt: "White LIOTA Institute logo cap",
    altEs: "Gorra blanca con el logo de LIOTA Institute",
    tone: "from-amber-400 to-orange-500",
  },
  {
    kind: "shirt",
    brand: "UOIA",
    titleEn: "UOIA Knowledge Seeker Tee — Black",
    id: "uoia-black-shirt",
    titleEs: "Playera UOIA Knowledge Seeker — Negra",
    descriptionEn: "Black academy tee with the UOIA Knowledge Seeker crest.",
    descriptionEs: "Playera negra de la academia con el escudo UOIA Knowledge Seeker.",
    price: 250,
    image: "/manus-storage/uoia-black-shirt_1682e2fb.jpeg",
    alt: "Black UOIA Knowledge Seeker crest T-shirt",
    altEs: "Playera negra con el escudo UOIA Knowledge Seeker",
    tone: "from-blue-800 to-slate-900",
  },
  {
    kind: "shirt",
    brand: "UOIA",
    titleEn: "UOIA Knowledge Seeker Tee — White",
    id: "uoia-white-shirt",
    titleEs: "Playera UOIA Knowledge Seeker — Blanca",
    descriptionEn: "White academy tee with the UOIA Knowledge Seeker crest.",
    descriptionEs: "Playera blanca de la academia con el escudo UOIA Knowledge Seeker.",
    price: 250,
    image: "/manus-storage/uoia-white-shirt_8ba59fc2.jpeg",
    alt: "White UOIA Knowledge Seeker crest T-shirt",
    altEs: "Playera blanca con el escudo UOIA Knowledge Seeker",
    tone: "from-emerald-600 to-teal-600",
  },
  {
    kind: "hat",
    brand: "UOIA",
    titleEn: "UOIA Knowledge Seeker Cap — White",
    id: "uoia-white-hat",
    titleEs: "Gorra UOIA Knowledge Seeker — Blanca",
    descriptionEn: "White cap featuring the academy's Knowledge Seeker crest.",
    descriptionEs: "Gorra blanca con el escudo Knowledge Seeker de la academia.",
    price: 150,
    image: "/manus-storage/uoia-white-hat_0dac8ce2.jpeg",
    alt: "White UOIA Knowledge Seeker crest cap",
    altEs: "Gorra blanca con el escudo UOIA Knowledge Seeker",
    tone: "from-sky-600 to-blue-700",
  },
  {
    kind: "hat",
    brand: "UOIA",
    titleEn: "UOIA Knowledge Seeker Cap — Black",
    id: "uoia-black-hat",
    titleEs: "Gorra UOIA Knowledge Seeker — Negra",
    descriptionEn: "Black cap featuring the academy's Knowledge Seeker crest.",
    descriptionEs: "Gorra negra con el escudo Knowledge Seeker de la academia.",
    price: 150,
    image: "/manus-storage/uoia-black-hat_85ad0907.jpeg",
    alt: "Black UOIA Knowledge Seeker crest cap",
    altEs: "Gorra negra con el escudo UOIA Knowledge Seeker",
    tone: "from-violet-700 to-indigo-900",
  },
  {
    kind: "book",
    brand: "LIOTA",
    titleEn: "L2 Español — Spanish as a Second Language",
    id: "l2-espanol-book",
    titleEs: "L2 Español — Español como Segunda Lengua",
    descriptionEn: "Spanish as a Second Language learning book by Sarah Lopes, with LIOTA and SSL cover branding.",
    descriptionEs: "Libro de aprendizaje de Español como Segunda Lengua de Sarah Lopes, con identidad gráfica de LIOTA y SSL.",
    price: 500,
    image: "/manus-storage/l2-espanol-cover-001_ca9a72e1.png",
    alt: "L2 Español Spanish as a Second Language book by Sarah Lopes",
    altEs: "Libro L2 Español, español como segunda lengua, de Sarah Lopes",
    tone: "from-orange-600 to-red-700",
  },
  {
    kind: "book",
    brand: "LIOTA",
    titleEn: "LIOTA Magic — Spanish Class",
    id: "liota-magic-book",
    titleEs: "LIOTA Magic — Clase de Español",
    descriptionEn: "LIOTA Magic Spanish Class learning book featuring a joyful multilingual learning community.",
    descriptionEs: "Libro LIOTA Magic para clase de español con una alegre comunidad de aprendizaje multilingüe.",
    price: 500,
    image: "/manus-storage/liota-magic-cover-001_76950735.png",
    alt: "LIOTA Magic Spanish Class learning book cover",
    altEs: "Portada del libro de aprendizaje LIOTA Magic para clase de español",
    tone: "from-sky-500 to-cyan-700",
  },
];

export default function Merch() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const [cart, setCart] = useState<Record<string, number>>({});
  const checkout = trpc.payment.createMerchCheckout.useMutation();

  const copy = isSpanish
    ? {
        eyebrow: "PRODUCTOS OFICIALES",
        title: "Lleva el aprendizaje contigo.",
        intro: "Colecciones LIOTA × UOIA para estudiantes, familias, educadores y Knowledge Seekers.",
        shirts: "Playeras",
        hats: "Gorras",
        books: "Libros",
        shirtPrice: "MX$250 c/u",
        hatPrice: "MX$150 c/u",
        bookPrice: "MX$500 c/u",
        collection: "Colección completa",
        cart: "Tu carrito",
        cartEmpty: "Agrega artículos para iniciar un pedido.",
        cartCount: "artículos",
        addToCart: "Agregar al carrito",
        remove: "Quitar uno",
        checkout: "Pagar de forma segura",
        processing: "Preparando pago seguro…",
        checkoutNote: "Los precios se muestran en MXN. La academia confirmará la entrega o recolección después del pago.",
        redirecting: "Abrimos Stripe Checkout en una pestaña nueva.",
        checkoutError: "No pudimos iniciar el pago. Inténtalo nuevamente o contacta a la academia.",
        inquiry: "Consulta disponibilidad",
        inquiryHint: "Los artículos se solicitan a través de la academia. Consulta colores, tallas y disponibilidad antes de comprar.",
        noteTitle: "Una colección para la comunidad",
        note: "Esta página muestra productos de LIOTA Institute y Universal One International Academy. Los precios se muestran en pesos mexicanos.",
        contact: "Contactar a la academia",
        catalogOnly: "Catálogo de productos",
      }
    : {
        eyebrow: "OFFICIAL MERCH",
        title: "Carry the learning with you.",
        intro: "LIOTA × UOIA collections for learners, families, educators, and Knowledge Seekers.",
        shirts: "T-Shirts",
        hats: "Caps",
        books: "Books",
        shirtPrice: "MX$250 each",
        hatPrice: "MX$150 each",
        bookPrice: "MX$500 each",
        collection: "Complete collection",
        cart: "Your cart",
        cartEmpty: "Add items to begin an order.",
        cartCount: "items",
        addToCart: "Add to cart",
        remove: "Remove one",
        checkout: "Secure checkout",
        processing: "Preparing secure checkout…",
        checkoutNote: "Prices are shown in MXN. The academy will confirm delivery or pickup after payment.",
        redirecting: "We opened Stripe Checkout in a new tab.",
        checkoutError: "We could not start checkout. Please try again or contact the academy.",
        inquiry: "Check availability",
        inquiryHint: "Items are requested through the academy. Please check color, size, and availability before purchasing.",
        noteTitle: "A collection for the community",
        note: "This page presents merchandise from LIOTA Institute and Universal One International Academy. Prices are displayed in Mexican pesos.",
        contact: "Contact the academy",
        catalogOnly: "Product catalogue",
      };

  const cartItems = useMemo(
    () => products.flatMap(product => {
      const quantity = cart[product.id] || 0;
      return quantity > 0 ? [{ product, quantity }] : [];
    }),
    [cart],
  );
  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cartItems.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const updateQuantity = (productId: string, delta: number) => {
    setCart(current => {
      const nextQuantity = Math.max(0, Math.min(10, (current[productId] || 0) + delta));
      const next = { ...current };
      if (nextQuantity === 0) delete next[productId];
      else next[productId] = nextQuantity;
      return next;
    });
  };

  const beginCheckout = async () => {
    if (cartItems.length === 0) return;
    try {
      const { checkoutUrl } = await checkout.mutateAsync({
        items: cartItems.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        origin: window.location.origin,
      });
      toast.success(copy.redirecting);
      const checkoutWindow = window.open(checkoutUrl, "_blank", "noopener,noreferrer");
      if (!checkoutWindow) window.location.assign(checkoutUrl);
    } catch {
      toast.error(copy.checkoutError);
    }
  };

  const renderProduct = (product: MerchProduct) => {
    const Icon = product.kind === "shirt" ? Shirt : product.kind === "hat" ? Glasses : BookOpen;
    const kindLabel = product.kind === "shirt" ? copy.shirts : product.kind === "hat" ? copy.hats : copy.books;
    return (
      <article key={`${product.brand}-${product.titleEn}`} className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-slate-50 to-slate-200 p-3">
          <img src={product.image} alt={isSpanish ? product.altEs : product.alt} className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]" />
          <div className={`absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${product.tone} px-3 py-1.5 text-xs font-black tracking-wider text-white shadow-lg`}>
            <Icon className="h-3.5 w-3.5" /> {product.brand}
          </div>
        </div>
        <div className="p-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-teal-700">{product.brand} · {kindLabel}</p>
          <h2 className="mt-2 min-h-12 text-lg font-black leading-tight text-slate-900">{isSpanish ? product.titleEs : product.titleEn}</h2>
          <p className="mt-2 min-h-12 text-sm leading-relaxed text-slate-600">{isSpanish ? product.descriptionEs : product.descriptionEn}</p>
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-xl font-black text-slate-900">MX${product.price.toLocaleString("es-MX")}</span>
            <Button type="button" size="sm" onClick={() => updateQuantity(product.id, 1)} className="bg-slate-900 text-xs font-bold hover:bg-teal-700"><ShoppingBag className="mr-1.5 h-3.5 w-3.5" />{copy.addToCart}</Button>
          </div>
          <Link href="/contact" className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 transition-colors hover:text-teal-900">
            {copy.inquiry} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-amber-50 via-white to-teal-50 text-slate-900">
      <NavBar />
      <main className="pt-20 lg:pt-24">
        <section className="relative overflow-hidden border-b border-amber-100 bg-slate-950 px-4 py-16 text-white sm:px-6 lg:px-8 lg:py-24">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(234,179,8,0.24),_transparent_38%),radial-gradient(circle_at_bottom_left,_rgba(20,184,166,0.24),_transparent_42%)]" />
          <div className="relative mx-auto max-w-5xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/10 px-4 py-2 text-xs font-black tracking-[0.18em] text-amber-200"><Sparkles className="h-4 w-4" /> {copy.eyebrow}</div>
            <h1 className="mx-auto max-w-3xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">{copy.title}</h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">{copy.intro}</p>
            <div className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-3 text-sm font-bold">
              <span className="rounded-xl bg-white/10 px-4 py-2"><Shirt className="mr-2 inline h-4 w-4 text-amber-300" />{copy.shirtPrice}</span>
              <span className="rounded-xl bg-white/10 px-4 py-2"><Glasses className="mr-2 inline h-4 w-4 text-teal-300" />{copy.hatPrice}</span>
              <span className="rounded-xl bg-white/10 px-4 py-2"><BookOpen className="mr-2 inline h-4 w-4 text-sky-300" />{copy.bookPrice}</span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-black tracking-[0.2em] text-teal-700">LIOTA × UOIA</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">{copy.collection}</h2>
            </div>
            <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-black text-amber-900">9 {isSpanish ? "artículos" : "items"}</span>
          </div>
          <aside className="mb-10 rounded-3xl border border-teal-200 bg-gradient-to-r from-teal-50 via-white to-amber-50 p-5 shadow-sm sm:p-6" aria-label={copy.cart}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-900 text-white"><ShoppingBag className="h-5 w-5" /></span><div><h3 className="text-lg font-black text-slate-900">{copy.cart}</h3><p className="text-sm font-medium text-slate-600">{cartItemCount} {copy.cartCount} · MX${cartTotal.toLocaleString("es-MX")}</p></div></div>
              <Button type="button" onClick={beginCheckout} disabled={cartItems.length === 0 || checkout.isPending} className="bg-gradient-to-r from-teal-600 to-emerald-600 font-black text-white hover:from-teal-700 hover:to-emerald-700">
                {checkout.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShoppingBag className="mr-2 h-4 w-4" />}{checkout.isPending ? copy.processing : copy.checkout}
              </Button>
            </div>
            {cartItems.length === 0 ? <p className="mt-4 text-sm text-slate-600">{copy.cartEmpty}</p> : <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{cartItems.map(({ product, quantity }) => <div key={product.id} className="flex items-center justify-between gap-3 rounded-xl border border-white bg-white/90 px-3 py-2.5"><span className="min-w-0 truncate text-sm font-bold text-slate-800">{isSpanish ? product.titleEs : product.titleEn}</span><div className="flex shrink-0 items-center gap-1"><Button type="button" variant="outline" size="icon" onClick={() => updateQuantity(product.id, -1)} className="h-7 w-7 border-slate-200 bg-white text-slate-700" aria-label={`${copy.remove}: ${isSpanish ? product.titleEs : product.titleEn}`}><Minus className="h-3.5 w-3.5" /></Button><span className="w-5 text-center text-sm font-black">{quantity}</span><Button type="button" variant="outline" size="icon" onClick={() => updateQuantity(product.id, 1)} className="h-7 w-7 border-slate-200 bg-white text-slate-700" aria-label={`${copy.addToCart}: ${isSpanish ? product.titleEs : product.titleEn}`}><Plus className="h-3.5 w-3.5" /></Button></div></div>)}</div>}
            <p className="mt-4 flex items-start gap-2 text-xs font-medium leading-relaxed text-slate-600"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />{copy.checkoutNote}</p>
          </aside>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{products.map(renderProduct)}</div>
        </section>

        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl rounded-3xl border border-teal-100 bg-white p-7 shadow-sm sm:p-10">
            <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <p className="text-xs font-black tracking-[0.2em] text-teal-700">{copy.catalogOnly}</p>
                <h2 className="mt-2 text-2xl font-black text-slate-900">{copy.noteTitle}</h2>
                <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">{copy.note}</p>
                <p className="mt-4 flex items-start gap-2 text-sm font-semibold text-slate-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />{copy.inquiryHint}</p>
              </div>
              <Link href="/contact" className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-5 py-3 font-black text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]">{copy.contact}<ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
