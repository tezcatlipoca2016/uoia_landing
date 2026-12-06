type NativeCopy = { en: string; es: string };
type StoryChapter = { start: number; time: string; label: NativeCopy };
export type ParentStory = {
  slug: string; parent: string; role: NativeCopy; topic: NativeCopy; question: NativeCopy;
  title: NativeCopy; summary: NativeCopy; posterAlt: NativeCopy;
  poster: string; posterWidth: number; posterHeight: number; video: string;
  duration: number; durationLabel: string; quoteEs: string; quoteEn: string; quoteTime: string;
  chapters: readonly StoryChapter[];
};
export const PARENT_STORY_ORIGIN = "https://universaloneacademy.com";
const stamp = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const chapter = (start: number, en: string, es: string): StoryChapter => ({ start, time: stamp(start), label: { en, es } });

// Owner-supplied interviews. First-name attribution; no copied student records.
// Poster/video pairings verified against the original video frames and transcripts.
export const PARENT_STORIES: readonly ParentStory[] = [
  {
    slug: "english-and-happiness", parent: "Mafer",
    role: { en: "Mother of two UOIA students", es: "Madre de dos estudiantes de UOIA" },
    topic: { en: "English & joyful learning", es: "Inglés y ganas de aprender" },
    question: { en: "English and happiness?", es: "¿Inglés y felicidad?" },
    title: { en: "Hearing her daughter speak English", es: "Escuchar a su hija hablar inglés" },
    summary: { en: "Mafer shares why her daughter’s trial day mattered, the joy she sees in school, and the English conversations she now hears at home.", es: "Mafer comparte por qué fue importante el día de prueba de su hija, la alegría que ve al ir a la escuela y las conversaciones en inglés que ahora escucha en casa." },
    posterAlt: { en: "Original testimonial portrait of Mafer, a UOIA mother wearing pink glasses", es: "Retrato original del testimonio de Mafer, madre de UOIA con lentes rosas" },
    poster: "/manus-storage/public/choice-poster_c8c24994.webp", posterWidth: 957, posterHeight: 1644,
    video: "/manus-storage/public/choice_5a161ab3.mp4", duration: 238.282993, durationLabel: stamp(Math.round(238.282993)),
    quoteEs: "Escuchar a mi hija hablar inglés. Es maravilloso.",
    quoteEn: "Hearing my daughter speak English. It’s wonderful.", quoteTime: stamp(98.32),
    chapters: [chapter(9.2, "Why the trial day mattered", "Por qué fue importante el día de prueba"), chapter(62.44, "The joy of going to school", "Las ganas de ir a la escuela"), chapter(98.32, "Hearing English at home", "Escuchar inglés en casa")],
  },
  {
    slug: "a-different-way-to-learn", parent: "Eduardo",
    role: { en: "Father of three UOIA students", es: "Padre de tres estudiantes de UOIA" },
    topic: { en: "A different learning approach", es: "Otra forma de aprender" },
    question: { en: "A different way to learn?", es: "¿Otra forma de aprender?" },
    title: { en: "We all learn in different ways", es: "Todos aprendemos de diferentes formas" },
    summary: { en: "Eduardo reflects on the academy’s flexible approach, his children’s enthusiasm for school, and the English progress he has noticed in his family.", es: "Eduardo habla del enfoque flexible de la academia, el entusiasmo de sus hijos por ir a la escuela y los avances en inglés que ha observado en su familia." },
    posterAlt: { en: "Original testimonial portrait of Eduardo, a UOIA father in a light shirt", es: "Retrato original del testimonio de Eduardo, padre de UOIA con camisa clara" },
    poster: "/manus-storage/public/father-poster_e7268e0a.webp", posterWidth: 951, posterHeight: 1654,
    video: "/manus-storage/public/father_f7dd6b91.mp4", duration: 154.436009, durationLabel: stamp(Math.round(154.436009)),
    quoteEs: "Todos aprendemos de diferentes formas.", quoteEn: "We all learn in different ways.", quoteTime: stamp(45),
    chapters: [chapter(37.2, "How learning feels different", "Qué tiene de diferente el aprendizaje"), chapter(63.8, "Happy to come to school", "La alegría de ir a la escuela"), chapter(78, "English progress in his family", "Avances en inglés en su familia")],
  },
  {
    slug: "why-our-family-chose-uoia", parent: "Ale",
    role: { en: "Mother of three UOIA students", es: "Madre de tres estudiantes de UOIA" },
    topic: { en: "Family choice & independence", es: "Elección familiar e independencia" },
    question: { en: "Why choose UOIA?", es: "¿Por qué elegir UOIA?" },
    title: { en: "Why our family chose Universal One", es: "Por qué nuestra familia eligió Universal One" },
    summary: { en: "Ale explains what drew her family to the academy and the independence, creativity, music, sport, and English learning she sees in her three children.", es: "Ale explica qué llevó a su familia a elegir la academia y la independencia, creatividad, música, deporte y aprendizaje del inglés que ve en sus tres hijos." },
    posterAlt: { en: "Original testimonial portrait of Ale, a UOIA mother wearing a dark blazer", es: "Retrato original del testimonio de Ale, madre de UOIA con saco oscuro" },
    poster: "/manus-storage/public/belonging-poster_73ee0971.webp", posterWidth: 1040, posterHeight: 1512,
    video: "/manus-storage/public/belonging_574159d9.mp4", duration: 243.856009, durationLabel: stamp(Math.round(243.856009)),
    quoteEs: "Pues que son independientes.", quoteEn: "That they’re independent.", quoteTime: stamp(112.72),
    chapters: [chapter(5.84, "Why she chose the academy", "Por qué eligió la academia"), chapter(74.44, "Growing independence", "El desarrollo de la independencia"), chapter(138.18, "English across her family", "El inglés en su familia")],
  },
  {
    slug: "confidence-and-learning-at-their-pace", parent: "Andrea",
    role: { en: "Mother of two UOIA students", es: "Madre de dos estudiantes de UOIA" },
    topic: { en: "Confidence & each child’s pace", es: "Confianza y ritmo propio" },
    question: { en: "Confidence and their own pace?", es: "¿Confianza y ritmo propio?" },
    title: { en: "Learning at their own pace", es: "Aprender a su propio ritmo" },
    summary: { en: "Andrea describes finding a nontraditional learning environment, the confidence she sees in her daughters, and learning guided by their interests and pace.", es: "Andrea describe cómo encontró un entorno de aprendizaje no tradicional, la confianza que ve en sus hijas y una educación que respeta sus intereses y su ritmo." },
    posterAlt: { en: "Original testimonial portrait of Andrea, a UOIA mother in an embroidered blouse", es: "Retrato original del testimonio de Andrea, madre de UOIA con blusa bordada" },
    poster: "/manus-storage/public/english-poster_88ed4c0d.webp", posterWidth: 938, posterHeight: 1677,
    video: "/manus-storage/public/english_ccfb7aa7.mp4", duration: 142.366667, durationLabel: stamp(Math.round(142.366667)),
    quoteEs: "La libertad que tienen para precisamente aprender por lo que a ellas les gusta y que van a su ritmo.",
    quoteEn: "The freedom they have to learn through what they enjoy, and at their own pace.", quoteTime: stamp(66.96),
    chapters: [chapter(66.96, "Learning through their interests", "Aprender a partir de sus intereses"), chapter(93.22, "Her daughters’ English progress", "Los avances en inglés de sus hijas"), chapter(105.46, "Her advice to other parents", "Su consejo para otras familias")],
  },
];

export const findParentStory = (slug: string) => PARENT_STORIES.find(story => story.slug === slug);
export const storyPath = (slug: string) => `/parent-stories/${slug}`;
export function normalizeStoryStart(value: number, duration: number) {
  return Number.isFinite(value) && value >= 0 && duration > 0 ? Math.min(Math.floor(value), Math.max(0, Math.floor(duration) - 1)) : 0;
}
export function parentStoryUrl(slug?: string, start?: number) {
  const story = slug ? findParentStory(slug) : undefined;
  const path = story ? storyPath(story.slug) : "/parent-stories";
  const seconds = story && start !== undefined ? normalizeStoryStart(start, story.duration) : 0;
  return `${PARENT_STORY_ORIGIN}${path}${seconds > 0 ? `?t=${seconds}` : ""}`;
}

export function suggestedParentStory(question: string): ParentStory | undefined {
  if (/\bingl[eé]s\b|\benglish\b|felici|\bhapp(?:y|iness)\b|alegr[ií]a/i.test(question)) return PARENT_STORIES[0];
  if (/confian|ritmo|autoestima|\bconfidence\b|own pace|self.esteem/i.test(question)) return PARENT_STORIES[3];
  if (/independ|por qu[eé].*(?:eleg|escog)|why.*(?:choose|chose)/i.test(question)) return PARENT_STORIES[2];
  if (/tradicion|traditional|forma de aprender|different way to learn|learning (?:approach|style)|testimonio|testimonial|recomendaci|recommendation|\breviews?\b|what (?:do|are) parents|qu[eé] (?:dicen|opinan) (?:(?:los|las) )?(?:padres|pap[aá]s|familias)/i.test(question)) return PARENT_STORIES[1];
  return undefined;
}
export function parentStoryLinkCopy(story: ParentStory, language: "en" | "es") {
  return language === "es"
    ? `Una familia comparte su experiencia: [${story.title.es}](${parentStoryUrl(story.slug)}).`
    : `A parent shares their experience: [${story.title.en}](${parentStoryUrl(story.slug)}).`;
}
export function isParentTestimonialQuestion(question: string) {
  return /testimonio|testimonial|recomendaci|recommendation|\breviews?\b|what (?:do|are) parents|qu[eé] (?:dicen|opinan) (?:(?:los|las) )?(?:padres|pap[aá]s|familias)/i.test(question);
}
