import { describe, expect, it } from "vitest";
import { routeIntroHtml } from "./routeDelivery";
import { seoPageContent } from "../shared/seoContent";

const camps = [
  { language: "en", href: "https://liotacamps.com/en", label: "Winter Camp for Kids in Conkal, near Mérida", before: "skateboard classes with NIIK Skate, and ", after: ". Homeschool families can also compare software licenses" },
  { language: "es", href: "https://liotacamps.com/", label: "Campamento de Invierno en Conkal, cerca de Mérida", before: "clases de skateboard con NIIK Skate y ", after: ". Las familias homeschool también pueden comparar licencias" },
] as const;

describe("homepage LIOTA Camps inline links", () => {
  for (const camp of camps) {
    it(`replaces the existing ${camp.language} seasonal mention with the exact followed anchor in initial HTML`, () => {
      const html = routeIntroHtml("/");
      const anchor = `<a href="${camp.href}">${camp.label}</a>`;
      expect(html.split(anchor)).toHaveLength(2);
      expect(html).toContain(`${camp.before}${anchor}${camp.after}`);
      expect(html).not.toContain("seasonal LIOTA camps");
      expect(html).not.toContain("campamentos de temporada con LIOTA");
      expect(anchor).not.toMatch(/nofollow|sponsored|ugc|target=/);
      expect(html).toContain(camp.language === "es" ? 'lang="es-MX"' : 'lang="en"');
    });
  }

  it("escapes structured inline text, labels and attributes rather than accepting raw HTML", () => {
    const section = seoPageContent("Home", "en")!.sections[1];
    const original = section.body;
    try {
      section.body = [[
        "<em>plain text</em> ",
        { href: 'https://liotacamps.com/en?x="&y=1', label: '<strong>Camp & play</strong>' },
      ]];
      const html = routeIntroHtml("/");
      expect(html).toContain('&lt;em&gt;plain text&lt;/em&gt; <a href="https://liotacamps.com/en?x=&quot;&amp;y=1">&lt;strong&gt;Camp &amp; play&lt;/strong&gt;</a>');
      expect(html).not.toContain("<em>plain text</em>");
      expect(html).not.toContain("<strong>Camp & play</strong>");
    } finally {
      section.body = original;
    }
  });
});
