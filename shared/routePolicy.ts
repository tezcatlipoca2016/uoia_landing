import { findParentStory, PARENT_STORIES } from "./parentStories";
import { CONKAL_GUIDE_PATH } from "./conkalGuide";

export const CANONICAL_ORIGIN = "https://universaloneacademy.com";
export type NativeRouteCopy = { en: string; es: string };
export type RoutePrivacy = "marketing" | "sensitive" | "withdrawn";
export type PageKey = "Home" | "ConkalGuide" | "Athletics" | "SkateboardAcademy" | "Apply" | "Enrollment" | "ScheduleVisit" | "NewFamily" | "AcademyData" | "ParentStories" | "Worldschool" | "StudentDashboard" | "LearningSoftware" | "SoftwareLicenseConfirmation" | "StudentSoftware" | "AdminLogin" | "AdminSetup" | "AdminSecurity" | "AdminDashboard" | "Portal" | "Contact" | "PrivacyPolicy" | "About" | "MediaHub" | "PaymentSuccess" | "PaymentCancel" | "AIAcademy" | "SteamCurriculum" | "Polyglot" | "GapYearUnavailable" | "CoachTraining" | "TeacherTraining" | "TrackSelection" | "EnglishPlacement" | "Careers" | "Merch" | "BecaPionerosIA" | "StudentJournal" | "JournalEntry" | "Blog" | "BlogPost" | "CMSDashboard" | "CMSBlogList" | "CMSBlogEditor" | "CMSPageContent" | "CMSStaff" | "CMSMediaLibrary" | "CMSSiteSettings" | "NotFound";
export type RouteDefinition = {
  path: string;
  aliases: readonly string[];
  page: PageKey;
  privacy: RoutePrivacy;
  staffGuard: boolean;
  indexable: boolean;
  overlays: boolean;
  title: NativeRouteCopy;
  description: NativeRouteCopy;
};
const copy = (en: string, es: string): NativeRouteCopy => ({ en, es });
function publicRoute(path: string, page: PageKey, title: NativeRouteCopy, description: NativeRouteCopy, aliases: string[] = [], overlays = true): RouteDefinition {
  return { path, page, title, description, aliases, privacy: "marketing", staffGuard: false, indexable: true, overlays };
}
function sensitive(path: string, page: PageKey, aliases: string[] = [], staffGuard = false): RouteDefinition {
  return { path, page, aliases, privacy: "sensitive", staffGuard, indexable: false, overlays: false, title: copy("Secure access", "Acceso seguro"), description: copy("Use the academy’s secure application and family services.", "Usa los servicios seguros de solicitudes y familias de la academia.") };
}

/** Single inventory for client routing, server delivery and public crawler resources.
 * A public form remains reachable but is always privacy-sensitive, never marketing.
 */
export const ROUTE_MANIFEST: readonly RouteDefinition[] = [
  publicRoute("/", "Home", copy("Universal One International Academy", "Universal One International Academy"), copy("Explore personalized learning, STEAM, languages and athletics at Universal One. Our active study locations are Mérida and Denver. Explore programs or contact Admissions to find your next step.", "Conoce el aprendizaje personalizado, STEAM, idiomas y atletismo en Universal One. Nuestras sedes activas son Mérida y Denver. Explora los programas o contacta a Admisiones para conocer el siguiente paso.")),
  publicRoute("/athletics", "Athletics", copy("International athletics", "Atletismo internacional"), copy("Explore Universal One’s athletics and education pathways, with admissions guidance for prospective families.", "Conoce los programas de atletismo y educación de Universal One, con orientación de Admisiones para familias interesadas."), ["/international-athletics"]),
  publicRoute("/skateboard-academy", "SkateboardAcademy", copy("Skateboard Academy", "Academia de Skateboard"), copy("Learn about skateboarding and education at Universal One and ask Admissions about the pathway.", "Conoce el skateboard y la educación en Universal One y consulta a Admisiones sobre el programa.")),
  sensitive("/apply", "Apply", ["/admissions"]),
  sensitive("/enrollment", "Enrollment"),
  sensitive("/schedule-visit", "ScheduleVisit"),
  sensitive("/new-family", "NewFamily"),
  { ...publicRoute(CONKAL_GUIDE_PATH, "ConkalGuide", copy("Conkal family guide", "Guía para familias de Conkal"), copy("Open the Spanish-language family guide while its source files are being prepared for the academy website.", "Abre la guía en español para familias mientras se preparan sus archivos para el sitio de la academia."), [], false), indexable: false },
  publicRoute("/academy-data", "AcademyData", copy("About our academy", "Información de la academia"), copy("Read information about Universal One’s educational approach and learning community.", "Consulta información sobre el enfoque educativo y la comunidad de aprendizaje de Universal One.")),
  publicRoute("/parent-stories/:slug", "ParentStories", copy("Parent stories", "Historias de familias"), copy("Watch original interviews with Universal One families. Personal experiences are not guarantees of outcomes.", "Mira entrevistas originales con familias de Universal One. Las experiencias personales no son garantías de resultados."), [], false),
  publicRoute("/parent-stories", "ParentStories", copy("Parent stories", "Historias de familias"), copy("Four original interviews with current Universal One families about learning, English and life at the academy.", "Cuatro entrevistas originales con familias actuales de Universal One sobre el aprendizaje, el inglés y la vida en la academia."), [], false),
  publicRoute("/worldschool", "Worldschool", copy("Worldschool", "Worldschool"), copy("Explore Universal One’s worldschool approach and ask Admissions about current options.", "Conoce el enfoque worldschool de Universal One y consulta a Admisiones sobre las opciones actuales.")),
  sensitive("/student-dashboard", "StudentDashboard", ["/student/dashboard"]),
  publicRoute("/learning-software", "LearningSoftware", copy("Learning software", "Software educativo"), copy("Explore Typebridge, StarNet Quest and Amoxcalli learning tools. School-code access is separate from admissions status.", "Conoce las herramientas educativas Typebridge, StarNet Quest y Amoxcalli. El acceso con código escolar es distinto del estado de tu solicitud."), [], false),
  sensitive("/software-license-confirmation", "SoftwareLicenseConfirmation"),
  sensitive("/student-software", "StudentSoftware"),
  sensitive("/admin/login", "AdminLogin"),
  sensitive("/admin/setup", "AdminSetup"),
  sensitive("/admin/security", "AdminSecurity", [], true),
  sensitive("/admin", "AdminDashboard", [], true),
  sensitive("/portal", "Portal", ["/track"]),
  sensitive("/contact", "Contact"),
  publicRoute("/privacy", "PrivacyPolicy", copy("Privacy policy", "Aviso de privacidad"), copy("Read Universal One’s privacy information and how to contact the academy about your data.", "Consulta la información de privacidad de Universal One y cómo contactar a la academia sobre tus datos."), [], false),
  publicRoute("/about", "About", copy("About Universal One", "Conoce Universal One"), copy("Meet Universal One International Academy and learn about our educational approach and community in Mérida and Denver.", "Conoce Universal One International Academy, nuestro enfoque educativo y nuestra comunidad en Mérida y Denver.")),
  publicRoute("/media", "MediaHub", copy("Academy media and gallery", "Galería de la academia"), copy("Explore Universal One’s original academy photos, videos and community media.", "Explora fotos, videos y contenido original de la comunidad de Universal One."), ["/gallery"]),
  sensitive("/payment-success", "PaymentSuccess"),
  sensitive("/payment-cancel", "PaymentCancel"),
  publicRoute("/ai-academy", "AIAcademy", copy("AI Academy", "Academia de IA"), copy("Explore Universal One’s AI learning pathway and ask Admissions about current program options.", "Conoce el programa de aprendizaje de IA de Universal One y consulta las opciones actuales con Admisiones.")),
  publicRoute("/steam-curriculum", "SteamCurriculum", copy("STEAM curriculum", "Plan de estudios STEAM"), copy("Explore science, technology, engineering, arts and mathematics learning at Universal One.", "Conoce el aprendizaje de ciencias, tecnología, ingeniería, artes y matemáticas en Universal One."), ["/steam"]),
  publicRoute("/polyglot", "Polyglot", copy("LIOTA Polyglot Program", "Programa Políglota de LIOTA"), copy("Explore the LIOTA Polyglot Program and language learning at Universal One.", "Conoce el Programa Políglota de LIOTA y el aprendizaje de idiomas en Universal One."), ["/polyglot-program"]),
  { ...sensitive("/gap-year", "GapYearUnavailable", ["/gap-year-program"]), privacy: "withdrawn" },
  publicRoute("/international-coach-training", "CoachTraining", copy("International coach training", "Formación internacional de entrenadores"), copy("Learn about coach training in Mérida and eligibility-gated international residency options. Ask Admissions about requirements.", "Conoce la formación de entrenadores en Mérida y las opciones de residencia internacional sujetas a elegibilidad. Consulta los requisitos con Admisiones."), ["/coach-training"]),
  publicRoute("/teacher-training", "TeacherTraining", copy("Teacher Training Institute", "Instituto de Formación Docente"), copy("Live STEAM, ESL and AI-tools teacher training in Mérida, Mexico, onsite or online. 6-week, 3-month and 6-month programs priced in USD.", "Formación docente en vivo en STEAM, ESL y herramientas de IA en Mérida, México, presencial o en línea. Programas de 6 semanas, 3 y 6 meses con cuotas en USD."), ["/international-teacher-training"]),
  sensitive("/track-selection", "TrackSelection", ["/select-tracks"]),
  sensitive("/english-placement", "EnglishPlacement", ["/english-level-check"]),
  sensitive("/careers", "Careers"),
  publicRoute("/merch", "Merch", copy("Academy merchandise", "Productos de la academia"), copy("Explore Universal One academy merchandise and contact the academy for details.", "Conoce los productos de Universal One y contacta a la academia para obtener detalles.")),
  sensitive("/beca2026", "BecaPionerosIA", ["/beca-pioneros-ia"]),
  sensitive("/journal", "StudentJournal"),
  sensitive("/journal/:id", "JournalEntry"),
  sensitive("/student/journal", "StudentJournal"),
  sensitive("/student/journal/new", "StudentJournal"),
  sensitive("/student/journal/:id", "JournalEntry"),
  publicRoute("/blog", "Blog", copy("Academy blog", "Blog de la academia"), copy("Read news and articles from Universal One International Academy.", "Lee noticias y artículos de Universal One International Academy.")),
  // Dynamic article rows are indexable only after the server confirms status=published.
  // Keeping the static route fail-closed prevents unknown slugs from becoming 200 pages.
  { ...publicRoute("/blog/:slug", "BlogPost", copy("Academy article", "Artículo de la academia"), copy("Read an article from Universal One International Academy.", "Lee un artículo de Universal One International Academy.")), indexable: false },
  sensitive("/cms", "CMSDashboard", [], true),
  sensitive("/cms/blog", "CMSBlogList", [], true),
  sensitive("/cms/blog/new", "CMSBlogEditor", [], true),
  sensitive("/cms/blog/:id", "CMSBlogEditor", [], true),
  sensitive("/cms/pages", "CMSPageContent", [], true),
  sensitive("/cms/staff", "CMSStaff", [], true),
  sensitive("/cms/media", "CMSMediaLibrary", [], true),
  sensitive("/cms/settings", "CMSSiteSettings", [], true),
  { ...sensitive("/404", "NotFound"), privacy: "withdrawn" },
];

export function routePathname(input: string): string {
  // Reject external/ambiguous paths rather than treating them as public URLs.
  if (!input.startsWith("/") || input.startsWith("//") || input.includes("\\")) return "";
  const pathname = input.split(/[?#]/, 1)[0];
  return pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
}
function matches(pattern: string, pathname: string): boolean {
  const expected = pattern.split("/");
  const actual = pathname.split("/");
  return expected.length === actual.length && expected.every((segment, index) => segment.startsWith(":") ? /^[a-zA-Z0-9_-]+$/.test(actual[index]) : segment === actual[index]);
}
export type ResolvedRoute = { route: RouteDefinition; canonicalPath: string; status: 200 | 404 };
export function resolveRoute(input: string): ResolvedRoute | undefined {
  const pathname = routePathname(input);
  const route = ROUTE_MANIFEST.find(item => [item.path, ...item.aliases].some(pattern => matches(pattern, pathname)));
  if (!route) return undefined;
  if (route.page === "ParentStories" && route.path.includes(":")) {
    const slug = pathname.split("/")[2];
    if (!findParentStory(slug)) return undefined;
    return { route, canonicalPath: `/parent-stories/${slug}`, status: 200 };
  }
  return { route, canonicalPath: route.path.includes(":") ? pathname : route.path, status: route.privacy === "withdrawn" ? 404 : 200 };
}

/** Fail closed: forms, portals, unknown routes, queries and fragments are never telemetry eligible. */
export function isMarketingTelemetryAllowed(input: string): boolean {
  if (/[?#]/.test(input)) return false;
  const resolved = resolveRoute(input);
  return !!resolved && resolved.status === 200 && resolved.route.privacy === "marketing" && resolved.route.indexable;
}
export function publicSitemapPaths(): string[] {
  return ROUTE_MANIFEST.filter(route => route.indexable && route.privacy === "marketing" && !route.path.includes(":"))
    .map(route => route.path).concat(PARENT_STORIES.map(story => `/parent-stories/${story.slug}`));
}

/** No rollout: an explicit consent/privacy review is required before enabling. */
export const MARKETING_TELEMETRY_ENABLED = false;
