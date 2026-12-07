import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A tiny state/ref harness lets node-only tests exercise the real event handlers
// and render their result without adding a DOM dependency or starting the app.
const fixture = vi.hoisted(() => ({
  current: 0,
  touch: { current: null as { x: number; y: number } | null },
}));
vi.mock("react", async importOriginal => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: () => [
      fixture.current,
      (next: number | ((current: number) => number)) => {
        fixture.current =
          typeof next === "function" ? next(fixture.current) : next;
      },
    ],
    useRef: () => fixture.touch,
  };
});
import ParentRecommendationsCarousel from "../client/src/components/ParentRecommendationsCarousel";

const source = readFileSync(
  resolve(
    process.cwd(),
    "client/src/components/ParentRecommendationsCarousel.tsx"
  ),
  "utf8"
);
const reviews = [
  {
    author: "Lindseigh S.",
    language: "en",
    original:
      "Amazing experience for my son. The school feels more like a family than a school. Perfect environment for kids in a new country, or learning a second language.",
    translation:
      "Una experiencia increíble para mi hijo. La escuela se siente más como una familia que como una escuela. Un ambiente perfecto para niños que están en un país nuevo o aprendiendo un segundo idioma.",
    role: ["UOIA parent", "Mamá de UOIA"],
    dates: ["February 2022", "febrero de 2022"],
    dateTime: "2022-02",
  },
  {
    author: "DamaMolikii D.",
    language: "es",
    original:
      "Muy recomendable para todos los papás que buscamos que el aprendizaje sea práctico, divertido y de interés para los niños, y que aprendan el inglés de manera cotidiana.",
    translation:
      "Highly recommended for all of us parents who want learning to be practical, fun, and interesting for children, and for them to learn English in everyday life.",
    role: ["UOIA parent", "Mamá de UOIA"],
    dates: ["November 2020", "noviembre de 2020"],
    dateTime: "2020-11",
  },
  {
    author: "Alexa Q.",
    language: "en",
    original:
      "Incredible way of learning! The environment for the kids is great, the teachers are awesome, and kids just love their classes!",
    translation:
      "¡Una forma increíble de aprender! El ambiente para los niños es excelente, los maestros son increíbles y ¡a los niños les encantan sus clases!",
    role: ["UOIA family recommendation", "Recomendación de familia UOIA"],
    dates: ["November 2020", "noviembre de 2020"],
    dateTime: "2020-11",
  },
  {
    author: "Luis T.",
    language: "es",
    original:
      "Ser maestro en esta academia es de lo mejor. Los chicos siempre tienen energía para aprender nuevas habilidades; el área de tecnología es una cosa maravillosa que les encanta mucho.",
    translation:
      "Being a teacher at this academy is one of the best experiences. The kids always have energy to learn new skills; the technology area is a wonderful thing that they really love.",
    role: ["UOIA educator", "Educador de UOIA"],
    dates: ["May 2024", "mayo de 2024"],
    dateTime: "2024-05",
  },
  {
    author: "Jamar H.-M.",
    language: "en",
    original:
      "I love the community and the environment they are cultivating for young adults to become global citizens. Being a former student of the founder, I still use and apply the information I learned as a young person.",
    translation:
      "Me encanta la comunidad y el ambiente que están cultivando para que los jóvenes se conviertan en ciudadanos del mundo. Como exalumno del fundador, sigo usando y aplicando lo que aprendí cuando era joven.",
    role: [
      "Former student & community member",
      "Exalumno y miembro de la comunidad",
    ],
    dates: ["February 2021", "febrero de 2021"],
    dateTime: "2021-02",
  },
];

beforeEach(() => {
  fixture.current = 0;
  fixture.touch.current = null;
  vi.stubGlobal("React", React);
});
afterEach(() => vi.unstubAllGlobals());

function render(isSpanish = false) {
  return renderToStaticMarkup(
    React.createElement(ParentRecommendationsCarousel, { isSpanish })
  );
}
function tree(isSpanish = false) {
  return ParentRecommendationsCarousel({ isSpanish });
}
type Element = React.ReactElement<Record<string, any>>;
function all(
  node: React.ReactNode,
  predicate: (props: Record<string, any>, type: unknown) => boolean
): Element[] {
  if (!React.isValidElement(node)) return [];
  const element = node as Element;
  return [
    ...(predicate(element.props, element.type) ? [element] : []),
    ...React.Children.toArray(element.props.children).flatMap(child =>
      all(child, predicate)
    ),
  ];
}
function button(label: string, isSpanish = false) {
  const found = all(
    tree(isSpanish),
    (props, type) => type === "button" && props["aria-label"] === label
  )[0];
  expect(found, `button: ${label}`).toBeDefined();
  return found;
}
function region() {
  return all(tree(), props => props.role === "region")[0];
}
function key(key: string, extra: Record<string, unknown> = {}) {
  const event = {
    key,
    preventDefault: vi.fn(),
    target: { closest: () => null },
    ...extra,
  };
  region().props.onKeyDown(event);
  return event;
}
function touchTarget(isInteractive = false) {
  return { closest: () => (isInteractive ? {} : null) };
}
function swipe(dx: number, dy = 0, isInteractive = false) {
  const props = region().props;
  props.onTouchStart({
    target: touchTarget(isInteractive),
    touches: [{ clientX: 150, clientY: 100 }],
  });
  props.onTouchEnd({
    changedTouches: [{ clientX: 150 + dx, clientY: 100 + dy }],
  });
}

const copy = {
  en: {
    title: "A sense of belonging, in their words.",
    eyebrow: "Selected Facebook recommendations",
    saved: "Not a live Facebook feed.",
    previous: "View previous recommendation",
    next: "View next recommendation",
    select: "View recommendation",
    item: "Recommendation",
    of: "of",
    group: "Choose a recommendation",
    translation: "English translation · original in Spanish",
    original: "Original in English",
    disclosure: "Read the original Spanish wording",
    source: "View the recommendations on Facebook",
    newTab: "opens in a new tab",
  },
  es: {
    title: "Pertenecer, en sus propias palabras.",
    eyebrow: "Recomendaciones seleccionadas de Facebook",
    saved: "No es un feed de Facebook en tiempo real.",
    previous: "Ver recomendación anterior",
    next: "Ver siguiente recomendación",
    select: "Ver recomendación",
    item: "Recomendación",
    of: "de",
    group: "Elegir una recomendación",
    translation: "Traducción al español · original en inglés",
    original: "Original en español",
    disclosure: "Leer el original en inglés",
    source: "Ver las recomendaciones en Facebook",
    newTab: "se abre en una pestaña nueva",
  },
};

describe("Facebook recommendations editorial presentation", () => {
  for (const language of ["en", "es"] as const) {
    const isSpanish = language === "es";
    const labels = copy[language];
    it(`server-renders all five saved recommendations, accurate roles, dates, and translation disclosures in ${language}`, () => {
      reviews.forEach((review, index) => {
        fixture.current = index;
        const html = render(isSpanish);
        const translated = review.language !== language;
        expect(html).toContain(
          `lang="${isSpanish ? "es-MX" : "en"}" translate="no"`
        );
        expect(html).toContain(labels.title);
        expect(html).toContain(labels.eyebrow);
        expect(html).toContain(labels.saved);
        expect(html).toContain(`<p class="font-bold">${review.author}</p>`);
        expect(html).toContain(
          review.role[Number(isSpanish)].replaceAll("&", "&amp;")
        );
        expect(html).toContain(
          `<time dateTime="${review.dateTime}">${review.dates[Number(isSpanish)]}</time>`
        );
        expect(html).toContain(
          `“${translated ? review.translation : review.original}”`
        );
        // The unchanged original is always present: primary quote or native disclosure.
        expect(html).toContain(`“${review.original}”`);
        expect(html).toContain(
          translated ? labels.translation : labels.original
        );
        if (translated) {
          expect(html).toContain("<details");
          expect(html).toContain(labels.disclosure);
          expect(html).toContain(`<blockquote lang="${review.language}"`);
          expect(html).not.toContain("<details open");
        } else {
          expect(html).not.toContain("<details");
          expect(html).not.toContain(labels.translation);
        }
        expect(html).toContain(
          `aria-label="${labels.item} ${index + 1} ${labels.of} 5: ${review.author}"`
        );
        expect(html).toContain(
          `role="status" aria-live="polite" aria-atomic="true" class="sr-only">${labels.item} ${index + 1} ${labels.of} 5: ${review.author}</p>`
        );
      });
    });

    it(`renders named 44px controls, a current indicator, keyboard help, and the safe source link in ${language}`, () => {
      const html = render(isSpanish);
      expect(html).toContain('id="family-recommendations-title"');
      expect(html).toContain(
        `aria-roledescription="${isSpanish ? "carrusel" : "carousel"}"`
      );
      expect(html).toContain(
        'aria-describedby="family-recommendations-instructions"'
      );
      expect(html).toContain(
        'aria-keyshortcuts="ArrowLeft ArrowRight Home End" tabindex="0"'
      );
      expect(html).toContain(`aria-label="${labels.group}"`);
      expect(html).toContain(`aria-label="${labels.previous}"`);
      expect(html).toContain(`aria-label="${labels.next}"`);
      expect(html).toContain(
        `aria-label="${labels.select} 1 ${labels.of} 5: Lindseigh S." aria-current="true"`
      );
      expect(html.match(/aria-current="true"/g)).toHaveLength(1);
      const controls = all(
        tree(isSpanish),
        (_props, type) => type === "button"
      );
      expect(controls).toHaveLength(7);
      for (const control of controls) {
        expect(control.props.className).toContain("min-h-11");
        expect(control.props.className).toContain("min-w-11");
        expect(control.props.className).toContain("focus-visible:outline");
        expect(control.props["aria-controls"]).toBe(
          "family-recommendation-slide"
        );
        expect(control.props.type).toBe("button");
      }
      reviews.forEach((review, index) => {
        expect(html).toContain(
          `aria-label="${labels.select} ${index + 1} ${labels.of} 5: ${review.author}"`
        );
      });
      expect(html).toContain(
        'href="https://www.facebook.com/universaloneacademy/reviews" target="_blank" rel="noopener noreferrer"'
      );
      expect(html).toContain(labels.source);
      expect(html).toContain(labels.newTab);
      expect(html).not.toMatch(
        /opacity:0|opacity-0|line-clamp|max-h-|overflow-hidden|autoplay|verified|ratingValue|aggregateRating|<img/
      );
      expect(html).not.toContain(isSpanish ? copy.en.title : copy.es.title);
    });
  }

  it("starts with Lindseigh, wraps previous/next immediately, and selects every named review", () => {
    expect(render()).toContain('class="font-bold">Lindseigh S.</p>');
    button(copy.en.previous).props.onClick();
    expect(fixture.current).toBe(4);
    expect(render()).toContain('class="font-bold">Jamar H.-M.</p>');
    button(copy.en.next).props.onClick();
    expect(fixture.current).toBe(0);
    for (let index = 0; index < reviews.length; index++) {
      button(
        `View recommendation ${index + 1} of 5: ${reviews[index].author}`
      ).props.onClick();
      expect(fixture.current).toBe(index);
      expect(render()).toContain(
        `class="font-bold">${reviews[index].author}</p>`
      );
    }
    button(copy.en.next).props.onClick();
    expect(fixture.current).toBe(0);
  });

  it("retains the selected review and its original through EN → es-MX → EN", () => {
    button("View recommendation 4 of 5: Luis T.").props.onClick();
    expect(render()).toContain(reviews[3].translation);
    expect(render(true)).toContain(reviews[3].original);
    expect(render(true)).toContain("Educador de UOIA");
    expect(render()).toContain(reviews[3].translation);
    expect(fixture.current).toBe(3);
    button(copy.es.next, true).props.onClick();
    expect(fixture.current).toBe(4);
    expect(render(true)).toContain("Exalumno y miembro de la comunidad");
  });

  it("implements immediate ArrowLeft/ArrowRight/Home/End without stealing native disclosure or modified keys", () => {
    expect(key("ArrowLeft").preventDefault).toHaveBeenCalledOnce();
    expect(fixture.current).toBe(4);
    expect(key("ArrowRight").preventDefault).toHaveBeenCalledOnce();
    expect(fixture.current).toBe(0);
    key("End");
    expect(fixture.current).toBe(4);
    key("Home");
    expect(fixture.current).toBe(0);
    for (const extra of [
      { altKey: true },
      { ctrlKey: true },
      { metaKey: true },
      { shiftKey: true },
      { defaultPrevented: true },
      { target: { closest: () => ({}) } },
    ]) {
      expect(key("ArrowRight", extra).preventDefault).not.toHaveBeenCalled();
      expect(fixture.current).toBe(0);
    }
    expect(key("Tab").preventDefault).not.toHaveBeenCalled();
    expect(key(" ").preventDefault).not.toHaveBeenCalled();
  });

  it("supports deliberate horizontal touch swipes with wraparound, without hijacking vertical scroll or interactive elements", () => {
    swipe(-80);
    expect(fixture.current).toBe(1);
    swipe(80);
    expect(fixture.current).toBe(0);
    swipe(80);
    expect(fixture.current).toBe(4);
    swipe(-80);
    expect(fixture.current).toBe(0);
    swipe(-20);
    expect(fixture.current).toBe(0);
    swipe(-70, 100);
    expect(fixture.current).toBe(0);
    swipe(-80, 0, true);
    expect(fixture.current).toBe(0);
    const props = region().props;
    props.onTouchStart({
      target: touchTarget(),
      touches: [{ clientX: 150, clientY: 100 }],
    });
    props.onTouchCancel();
    props.onTouchEnd({ changedTouches: [{ clientX: 50, clientY: 100 }] });
    expect(fixture.current).toBe(0);
    props.onTouchStart({
      target: touchTarget(),
      touches: [
        { clientX: 150, clientY: 100 },
        { clientX: 160, clientY: 100 },
      ],
    });
    props.onTouchEnd({ changedTouches: [{ clientX: 50, clientY: 100 }] });
    expect(fixture.current).toBe(0);
  });

  it("does not schedule motion, reset on language changes, request a feed, or constrain quote height", () => {
    expect(source).not.toMatch(
      /useEffect|setInterval|setTimeout|requestAnimationFrame|framer-motion|fetch\(|axios|key=\{isSpanish\}|key=\{language\}|line-clamp|max-h-|overflow-hidden|opacity-0|rating|verified/i
    );
    expect(source).toContain("bg-[#f5f4ea]");
    expect(source).toContain("text-[#143d32]");
    expect(source).toContain("touch-pan-y");
    expect(source).toContain('className="mt-3 break-words font-serif text-2xl');
  });
});
