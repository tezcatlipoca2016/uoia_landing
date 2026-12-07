import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  ACADEMY_CHANNEL,
  ACADEMY_PAGE_SIZE,
  ACADEMY_VIDEOS,
  CHANNEL_VIDEO_SNAPSHOT,
  EXISTING_ACADEMY_FEATURES,
  academyEmbed,
  academyThumbnail,
  buildAcademyLibrary,
  filterAcademyVideos,
  normalizeAcademySearch,
  paginateAcademyVideos,
  type ChannelVideo,
} from "../shared/academyChannelVideos";

const state = vi.hoisted(() => ({
  language: "en" as "en" | "es",
  inject: false,
  index: 0,
  values: ["", "all", 1, null, null] as unknown[],
}));
vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: state.language }),
}));
vi.mock("react", async importOriginal => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: (initial: unknown) => {
      if (!state.inject) return actual.useState(initial);
      const index = state.index++;
      return [
        state.values[index],
        (next: unknown) => {
          state.values[index] =
            typeof next === "function" ? next(state.values[index]) : next;
        },
      ];
    },
  };
});
import AcademyChannelGallery, {
  AcademyVideoThumbnail,
} from "../client/src/components/AcademyChannelGallery";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
beforeEach(() => {
  state.language = "en";
  state.inject = false;
  state.index = 0;
  state.values = ["", "all", 1, null, null];
});

const source = (path: string) =>
  readFileSync(resolve(process.cwd(), path), "utf8");
const gallerySource = source("client/src/components/AcademyChannelGallery.tsx");
const pageSource = source("client/src/pages/MediaHub.tsx");
const decode = (html: string) =>
  html
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"');
type Element = React.ReactElement<Record<string, any>>;
let tree: React.ReactNode;
function CaptureGallery() {
  state.index = 0;
  state.inject = true;
  try {
    tree = AcademyChannelGallery();
  } finally {
    state.inject = false;
  }
  return tree;
}
const render = () => renderToStaticMarkup(React.createElement(CaptureGallery));
function nodes(root: React.ReactNode): Element[] {
  if (Array.isArray(root)) return root.flatMap(node => nodes(node));
  if (!React.isValidElement(root)) return [];
  const element = root as Element;
  return [element, ...nodes(element.props.children)];
}
function text(root: React.ReactNode): string {
  if (Array.isArray(root)) return root.map(text).join("");
  if (React.isValidElement(root)) return text((root as Element).props.children);
  return typeof root === "string" || typeof root === "number"
    ? String(root)
    : "";
}
const button = (label: string) =>
  nodes(tree).find(
    node => node.type === "button" && text(node.props.children) === label
  )!;
const cards = (html: string) =>
  Array.from(html.matchAll(/data-video-id="([^"]+)"/g), match => match[1]);

// No network, database, browser, fake titles or per-video lookups are involved.
describe("verified Academy channel snapshot", () => {
  it("keeps the exact official channel and an honest saved-library date", () => {
    expect(ACADEMY_CHANNEL).toEqual({
      id: "UCs80pAtj0eXIqgAKqdamFwA",
      handle: "@universalonemerida",
      title: "Universal One International Academy",
      url: "https://www.youtube.com/@universalonemerida",
      updated: "2026-12-07",
    });
    const html = render();
    expect(html).toContain("Updated 7 Dec 2026");
    expect(html).toContain("not a live feed and does not update automatically");
    expect(html).toContain("Official channel · latest uploads");
    expect(html).toContain("132 retrieved channel items + 1 existing feature");
  });

  it("contains 132 authentic unique Shorts and 133 deduplicated library items", () => {
    expect(CHANNEL_VIDEO_SNAPSHOT).toHaveLength(132);
    expect(new Set(CHANNEL_VIDEO_SNAPSHOT.map(video => video.id)).size).toBe(
      132
    );
    expect(
      CHANNEL_VIDEO_SNAPSHOT.every(
        video => video.kind === "short" && video.durationSeconds === null
      )
    ).toBe(true);
    expect(ACADEMY_VIDEOS).toHaveLength(133);
    expect(new Set(ACADEMY_VIDEOS.map(video => video.id)).size).toBe(133);
    expect(
      ACADEMY_VIDEOS.filter(video => video.origin === "channel")
    ).toHaveLength(132);
    expect(ACADEMY_VIDEOS.filter(video => video.kind === "short")).toHaveLength(
      132
    );
    expect(ACADEMY_VIDEOS.filter(video => video.kind === "video")).toHaveLength(
      1
    );
  });

  it("preserves all retrieved titles verbatim and substitutes authentic titles for matched features", () => {
    for (const item of CHANNEL_VIDEO_SNAPSHOT) {
      expect(ACADEMY_VIDEOS.find(video => video.id === item.id)).toMatchObject({
        title: item.title,
        titleSource: "published",
        origin: "channel",
      });
    }
    expect(
      ACADEMY_VIDEOS.find(video => video.id === "J-OJKkjQLsk")?.title
    ).toBe(
      "🎨 Universal One International Academy Takes On The Art Gallery! 🏛️✨"
    );
    expect(
      ACADEMY_VIDEOS.find(video => video.id === "tHz2b2gUvhA")?.title
    ).toBe(
      "Inside the School of the Future: A Day at Universal One International Academy 🤖🚀"
    );
    expect(
      ACADEMY_VIDEOS.find(video => video.id === "Hm0nylW5JR8")
    ).toMatchObject({
      title: "STEAM Education in Action",
      titleSource: "editorial",
      origin: "existing-feature",
    });
    expect(CHANNEL_VIDEO_SNAPSHOT[0].title).toBe(
      "🎡 Feria Xmatkuil Adventure | Exploring, Discovering & Making Memories with Universal One Academy 🇲🇽✨"
    );
  });

  it("retains the three existing feature IDs and exact watch/short destinations once each", () => {
    expect(ACADEMY_VIDEOS.slice(0, 3).map(video => video.id)).toEqual([
      "Hm0nylW5JR8",
      "J-OJKkjQLsk",
      "tHz2b2gUvhA",
    ]);
    for (const feature of EXISTING_ACADEMY_FEATURES) {
      const matches = ACADEMY_VIDEOS.filter(video => video.id === feature.id);
      expect(matches).toHaveLength(1);
      expect(matches[0]).toMatchObject({
        featured: true,
        sourceUrl: feature.sourceUrl,
      });
    }
  });

  it("deduplicates safely, excludes withdrawn titles, and never trusts arbitrary source URLs", () => {
    const valid: ChannelVideo = {
      id: "abcdefghijk",
      title: "Original published title",
      kind: "short",
      sourceUrl: "javascript:alert(1)",
      durationSeconds: null,
    };
    const library = buildAcademyLibrary([
      valid,
      { ...valid, title: "Duplicate" },
      ...["HYSTI88ZzUc", "Beey1J4SBaA", "LqV3FS2H9yk", "Hpecj7tq9Gw"].map(id => ({ ...valid, id })),
      { ...valid, id: "lmnopqrstuv", title: "The Gap Year" },
      { ...valid, id: "zyxwvutsrqp", title: "Año sabático" },
      { ...valid, id: "invalid/id" },
    ]);
    expect(library.filter(video => video.id === valid.id)).toHaveLength(1);
    for (const id of ["HYSTI88ZzUc", "Beey1J4SBaA", "LqV3FS2H9yk", "Hpecj7tq9Gw"]) {
      expect(library.some(video => video.id === id)).toBe(false);
      expect(ACADEMY_VIDEOS.some(video => video.id === id)).toBe(false);
    }
    expect(library.find(video => video.id === valid.id)).toMatchObject({
      title: valid.title,
      sourceUrl: "https://www.youtube.com/watch?v=abcdefghijk",
    });
    expect(
      library.some(video =>
        /gap.year|sabático|invalid/i.test(video.title + video.id)
      )
    ).toBe(false);
    expect(
      ACADEMY_VIDEOS.some(video =>
        /gap[\s–—-]*year|año\s+sabático/i.test(video.title)
      )
    ).toBe(false);
    expect(render()).not.toMatch(
      /AYACPQM2ghE|Gap Year|NDoIufMDfVY|wV6GTthizlM/
    );
  });
});

describe("search, format filters, pagination and native language state", () => {
  it("normalizes case and diacritics and combines title terms with format filters", () => {
    expect(normalizeAcademySearch("  MÉRIDA  ")).toBe("merida");
    expect(
      filterAcademyVideos(ACADEMY_VIDEOS, "MERIDA", "all").map(
        video => video.id
      )
    ).toEqual(
      filterAcademyVideos(ACADEMY_VIDEOS, "Mérida", "all").map(
        video => video.id
      )
    );
    expect(
      filterAcademyVideos(ACADEMY_VIDEOS, "  art   gallery ", "short").map(
        video => video.id
      )
    ).toContain("J-OJKkjQLsk");
    expect(
      filterAcademyVideos(ACADEMY_VIDEOS, "art gallery", "video")
    ).toHaveLength(0);
    expect(
      filterAcademyVideos(ACADEMY_VIDEOS, "no matching title xyz", "all")
    ).toHaveLength(0);
  });

  it("renders only 12 initial lazy thumbnails and supports exact, non-overlapping pages", () => {
    expect(ACADEMY_PAGE_SIZE).toBe(12);
    const html = render();
    expect(cards(html)).toEqual(
      ACADEMY_VIDEOS.slice(0, 12).map(video => video.id)
    );
    expect(html.match(/<img\b/g)).toHaveLength(12);
    expect(html).toContain("133 items in the library");
    expect(html).toContain("Showing 1–12 of 133");
    expect(html).toContain("Page 1 of 12");
    const all = Array.from({ length: 12 }, (_, i) =>
      paginateAcademyVideos(ACADEMY_VIDEOS, i + 1)
    ).flat();
    expect(all.map(video => video.id)).toEqual(
      ACADEMY_VIDEOS.map(video => video.id)
    );
    expect(paginateAcademyVideos(ACADEMY_VIDEOS, 12)).toHaveLength(1);
    expect(paginateAcademyVideos(ACADEMY_VIDEOS, 13)).toEqual([]);
    expect(button("Previous").props.disabled).toBe(true);
    button("Next").props.onClick();
    const next = render();
    expect(cards(next)).toEqual(
      ACADEMY_VIDEOS.slice(12, 24).map(video => video.id)
    );
    expect(next).toContain("Showing 13–24 of 133");
    button("Previous").props.onClick();
    expect(cards(render())).toEqual(
      ACADEMY_VIDEOS.slice(0, 12).map(video => video.id)
    );
  });

  it("wires labeled search, format controls and reset to exact result counts", () => {
    render();
    expect(button("All133").props["aria-pressed"]).toBe(true);
    button("Shorts132").props.onClick();
    expect(render()).toContain("Showing 1–12 of 132");
    button("Videos1").props.onClick();
    expect(cards(render())).toEqual(["Hm0nylW5JR8"]);
    expect(render()).not.toContain("Video library pages");
    const input = nodes(tree).find(node => node.type === "input")!;
    input.props.onChange({ target: { value: "not a title xyz" } });
    expect(render()).toContain("No videos found");
    expect(render()).toContain("0 results");
    button("Show all").props.onClick();
    expect(cards(render())).toHaveLength(12);
    expect(state.values.slice(0, 3)).toEqual(["", "all", 1]);
  });

  it("preserves query, format, page and selected video across EN/ES switching", () => {
    state.values = ["universal", "short", 2, "J-OJKkjQLsk", null];
    const english = render();
    const selectedTitle = ACADEMY_VIDEOS.find(
      video => video.id === "J-OJKkjQLsk"
    )!.title;
    state.language = "es";
    const spanish = render();
    expect(cards(spanish)).toEqual(cards(english));
    expect(state.values).toEqual([
      "universal",
      "short",
      2,
      "J-OJKkjQLsk",
      null,
    ]);
    expect(text(tree)).toContain(selectedTitle);
    expect(spanish).toContain('value="universal"');
    expect(spanish).toContain("Buscar en la videoteca");
    expect(spanish).toContain("Actualizada el 7 dic 2026");
    expect(spanish).toContain("Título tal como se publicó");
    expect(spanish).toContain("sin traducción");
    expect(spanish).toContain("Anterior");
    expect(spanish).toContain("Siguiente");
    state.language = "en";
    expect(cards(render())).toEqual(cards(english));
    expect(gallerySource).not.toMatch(
      /key=\{(?:language|isSpanish)\}|setLanguage|switchLanguage|fetch\(|localStorage|useEffect/
    );
  });
});

describe("safe images and explicit-load accessible playback", () => {
  it("uses original remote thumbnails lazily without cropping or automatic embeds", () => {
    const html = render();
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain("youtube-nocookie.com");
    const images = html.match(/<img\b[^>]*>/g) ?? [];
    for (const image of images) {
      expect(image).toContain('loading="lazy"');
      expect(image).toContain('decoding="async"');
      expect(image).toContain("object-contain");
      expect(image).toMatch(
        /src="https:\/\/i\.ytimg\.com\/vi\/[A-Za-z0-9_-]{11}\/hqdefault\.jpg"/
      );
      expect(image).not.toContain("object-cover");
    }
    expect(academyThumbnail("J-OJKkjQLsk")).toBe(
      "https://i.ytimg.com/vi/J-OJKkjQLsk/hqdefault.jpg"
    );
    expect(gallerySource).toContain("onError={() => setUnavailable(true)}");
    expect(gallerySource).toContain("Miniatura no disponible");
    expect(gallerySource).toContain("Thumbnail unavailable");
    const thumb = renderToStaticMarkup(
      React.createElement(AcademyVideoThumbnail, {
        video: ACADEMY_VIDEOS[0],
        isSpanish: false,
      })
    );
    expect(thumb).toContain("object-contain");
  });

  it("selects one preview, creates exactly one privacy-enhanced iframe only on explicit Play, and removes it on close", () => {
    render();
    const preview = nodes(tree).find(
      node => node.type === "button" && node.props["aria-haspopup"] === "dialog"
    )!;
    preview.props.onClick({ currentTarget: { focus: vi.fn() } });
    expect(state.values[3]).toBe("Hm0nylW5JR8");
    render();
    expect(nodes(tree).filter(node => node.type === "iframe")).toHaveLength(0);
    expect(button("Play · load YouTube")).toBeDefined();
    const watch = nodes(tree).find(
      node =>
        node.type === "a" &&
        text(node.props.children) === "Watch on YouTube" &&
        node.props.href === "https://www.youtube.com/watch?v=Hm0nylW5JR8"
    );
    expect(watch).toBeDefined();
    button("Play · load YouTube").props.onClick();
    render();
    const players = nodes(tree).filter(node => node.type === "iframe");
    expect(players).toHaveLength(1);
    expect(players[0].props.src).toBe(
      "https://www.youtube-nocookie.com/embed/Hm0nylW5JR8?rel=0&autoplay=0"
    );
    expect(players[0].props.title).toContain("STEAM Education in Action");
    expect(players[0].props.allow).not.toContain("autoplay");
    nodes(tree)
      .find(
        node =>
          node.type === "button" && node.props["aria-label"] === "Close video"
      )!
      .props.onClick();
    render();
    expect(state.values.slice(3)).toEqual([null, null]);
    expect(nodes(tree).filter(node => node.type === "iframe")).toHaveLength(0);
    expect(academyEmbed("Hm0nylW5JR8")).toContain("autoplay=0");
  });

  it("provides Radix Escape/focus semantics, native close names, 44px controls and safe external fallback links", () => {
    state.values[3] = "tHz2b2gUvhA";
    render();
    const dialog = nodes(tree).find(
      node => typeof node.type === "function" && node.props.onOpenChange
    )!;
    expect(dialog.props.open).toBe(true);
    dialog.props.onOpenChange(false);
    expect(state.values.slice(3)).toEqual([null, null]);
    expect(gallerySource).toContain("DialogTitle");
    expect(gallerySource).toContain("DialogDescription");
    expect(gallerySource).toContain("onCloseAutoFocus");
    expect(gallerySource).toContain("opener.current?.focus()");
    expect(gallerySource).toContain("min-h-11 min-w-11");
    expect(gallerySource).toContain("focus-visible:ring-2");
    expect(gallerySource).toContain('"Cerrar video" : "Close video"');
    const dialogSource = source("client/src/components/ui/dialog.tsx");
    expect(dialogSource).toContain("@radix-ui/react-dialog");
    expect(dialogSource).toContain("onEscapeKeyDown={handleEscapeKeyDown}");
    const html = render();
    const links = html.match(/<a\b[^>]*>/g) ?? [];
    for (const link of links) {
      expect(link).toContain('target="_blank"');
      expect(link).toContain('rel="noopener noreferrer"');
      expect(decode(link)).toMatch(
        /href="https:\/\/www\.youtube\.com\/(?:@universalonemerida|watch\?v=[A-Za-z0-9_-]{11}|shorts\/[A-Za-z0-9_-]{11})"/
      );
    }
  });
});

describe("original media preservation boundary", () => {
  it("retains social and timeline data, original images and official destinations", () => {
    const images = [
      "WhatsAppImage2026-06-23at9.05.07PM_b5b5963b.jpeg",
      "WhatsAppImage2026-06-22at2.58.23PM(1)_1d27fb78.jpeg",
      "uni1vday_4dbc8069.jpg",
      "740462135_1461814692647883_4355354669969808036_n_a96aba37.jpg",
      "740343477_1461815379314481_5096174174334504212_n_9a838419.jpg",
      "WhatsAppImage2026-07-16at4.59.47PM_aa048ef9.jpeg",
    ];
    for (const image of images)
      expect(pageSource).toContain(`/manus-storage/${image}`);
    for (const url of [
      "https://www.instagram.com/uone.international.academy/",
      "https://www.facebook.com/universaloneacademy",
      "https://www.youtube.com/@universalonemerida",
      "https://www.tiktok.com/@universaloneacademy",
    ])
      expect(pageSource).toContain(url);
    expect(pageSource).toContain("facebook.com/plugins/page.php");
    expect(pageSource).toContain('href="/apply"');
    for (const year of ["2014", "2016", "2018", "2020", "2022", "2024"])
      expect(pageSource).toContain(`year: "${year}"`);
    expect(pageSource).toContain("<AcademyChannelGallery />");
    expect(pageSource).toContain(
      'className="grid grid-cols-3 gap-1 py-3 sm:flex"'
    );
    expect(pageSource).not.toMatch(/key=\{(?:language|isSpanish)\}/);
  });
});
