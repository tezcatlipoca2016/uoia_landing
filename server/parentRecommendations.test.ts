import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(resolve(process.cwd(), path), "utf8");
const carousel = read(
  "client/src/components/ParentRecommendationsCarousel.tsx"
);
const home = read("client/src/pages/Home.tsx");

const savedRecommendations = [
  {
    quote:
      "Ser maestro en esta academia es de lo mejor. Los chicos siempre tienen energía para aprender nuevas habilidades; el área de tecnología es una cosa maravillosa que les encanta mucho.",
    author: "Luis T.",
    roleEn: "UOIA educator",
    roleEs: "Educador de UOIA",
    date: "May 2024",
  },
  {
    quote:
      "Amazing experience for my son. The school feels more like a family than a school. Perfect environment for kids in a new country, or learning a second language.",
    author: "Lindseigh S.",
    roleEn: "UOIA parent",
    roleEs: "Mamá de UOIA",
    date: "February 2022",
  },
  {
    quote:
      "I love the community and the environment they are cultivating for young adults to become global citizens. Being a former student of the founder, I still use and apply the information I learned as a young person.",
    author: "Jamar H.-M.",
    roleEn: "Former student & community member",
    roleEs: "Exalumno y miembro de la comunidad",
    date: "February 2021",
  },
  {
    quote:
      "Incredible way of learning! The environment for the kids is great, the teachers are awesome, and kids just love their classes!",
    author: "Alexa Q.",
    roleEn: "UOIA family recommendation",
    roleEs: "Recomendación de familia UOIA",
    date: "November 2020",
  },
  {
    quote:
      "Muy recomendable para todos los papás que buscamos que el aprendizaje sea práctico, divertido y de interés para los niños, y que aprendan el inglés de manera cotidiana.",
    author: "DamaMolikii D.",
    roleEn: "UOIA parent",
    roleEs: "Mamá de UOIA",
    date: "November 2020",
  },
];

describe("homepage parent recommendation carousel", () => {
  it("preserves all five exact recorded quotes, minimal authors, distinct roles, and reporting dates together", () => {
    const data = carousel.slice(
      carousel.indexOf("const recommendations = ["),
      carousel.indexOf("] as const;")
    );
    expect(data.match(/quote:/g)).toHaveLength(5);
    expect(data.match(/author:/g)).toHaveLength(5);
    for (const recommendation of savedRecommendations) {
      const entry = data
        .split(/\n  \{/)
        .find(item => item.includes(`author: "${recommendation.author}"`));
      expect(entry).toBeDefined();
      for (const value of Object.values(recommendation))
        expect(entry).toContain(value);
    }
    expect(carousel).toContain(
      "https://www.facebook.com/universaloneacademy/reviews"
    );
    expect(carousel).toContain("Public Facebook recommendation");
    expect(carousel).toContain("Recomendación pública en Facebook");
    expect(carousel).not.toContain("Strickland");
    expect(carousel).not.toContain("Holmes-Moore");
    expect(carousel).not.toContain("DSaviñon");
  });

  it("leads with a confirmed parent, then family voices, without relabeling the educator or former student", () => {
    const order = [
      "Lindseigh S.",
      "DamaMolikii D.",
      "Alexa Q.",
      "Luis T.",
      "Jamar H.-M.",
    ];
    for (let index = 1; index < order.length; index++) {
      expect(carousel.indexOf(`author: "${order[index]}"`)).toBeGreaterThan(
        carousel.indexOf(`author: "${order[index - 1]}"`)
      );
    }
  });

  it("provides stable manual navigation instead of unsolicited movement", () => {
    expect(carousel).toContain(
      'aria-roledescription={isSpanish ? "carrusel" : "carousel"}'
    );
    expect(carousel).toContain("View previous recommendation");
    expect(carousel).toContain("Ver siguiente recomendación");
    expect(carousel).toContain(
      'aria-keyshortcuts="ArrowLeft ArrowRight Home End"'
    );
    expect(carousel).not.toMatch(
      /setInterval|setTimeout|AnimatePresence|framer-motion|opacity: 0|opacity-0/
    );
  });

  it("places both family features after academic highlights and before programs, outside the video-only expander", () => {
    const academicHighlights = home.indexOf('id="academic-highlights"');
    const parentStories = home.indexOf("<ParentStoriesFeature homepage />");
    const recommendations = home.indexOf(
      "<ParentRecommendationsCarousel isSpanish={isSpanish} />"
    );
    const programs = home.indexOf('<section id="programs"');
    const communityStories = home.indexOf('id="community-stories"');
    expect(academicHighlights).toBeGreaterThan(-1);
    expect(parentStories).toBeGreaterThan(academicHighlights);
    expect(recommendations).toBeGreaterThan(parentStories);
    expect(recommendations).toBeLessThan(programs);
    expect(programs).toBeLessThan(communityStories);
    expect(
      home.match(/<ParentRecommendationsCarousel isSpanish=\{isSpanish\} \/>/g)
    ).toHaveLength(1);
    expect(home.match(/<ParentStoriesFeature homepage \/>/g)).toHaveLength(1);
  });
});
