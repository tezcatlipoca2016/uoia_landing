export const EDTECH_LICENSE_TOOLS = {
  typebridge: "TypeBridge",
  starnetquest: "StarNet Quest",
  amoxcalli: "Amoxcalli",
  bundle: "All-Access Academy Bundle",
} as const;
export type EdTechToolId = keyof typeof EDTECH_LICENSE_TOOLS;
export type EdTechLicenseTerm = "semester" | "annual";

export function edTechLicenseHref(tool: EdTechToolId, term?: EdTechLicenseTerm): string {
  const params = new URLSearchParams({ program: "edtech-license", tool });
  if (term) params.set("term", term);
  return `/contact?${params.toString()}`;
}

export function getEdTechLicenseInquiry(params: URLSearchParams, isSpanish: boolean) {
  if (params.get("program") !== "edtech-license") return null;
  const requestedTool = params.get("tool") ?? "";
  const tool: EdTechToolId | null = Object.hasOwn(EDTECH_LICENSE_TOOLS, requestedTool) ? requestedTool as EdTechToolId : null;
  const requestedTerm = params.get("term");
  const term: EdTechLicenseTerm | null = requestedTerm === "semester" || requestedTerm === "annual" ? requestedTerm : null;
  const title = tool ? EDTECH_LICENSE_TOOLS[tool] : "TypeBridge, StarNet Quest & Amoxcalli";
  const termLabel = term === "semester" ? (isSpanish ? "semestral" : "semester") : term === "annual" ? (isSpanish ? "anual" : "annual") : (isSpanish ? "semestral o anual" : "semester or annual");
  const request = params.get("request");
  if (request === "school-quote" || request === "included-access") return {
    tool, term, title,
    subject: request === "school-quote" ? (isSpanish ? "Cotización escolar · 5 o más estudiantes" : "School quote · 5 or more students") : (isSpanish ? "Activar acceso incluido · Familia inscrita" : "Activate included access · Enrolled family"),
    message: request === "school-quote"
      ? (isSpanish ? `Solicitamos una cotización para 5 o más estudiantes para ${title}. Por favor, confirmen cobertura, vigencia y proceso de activación.` : `Please quote ${title} for 5 or more students. Please confirm coverage, validity and the activation process.`)
      : (isSpanish ? "Ya estamos inscritos en el ecosistema Universal One / LIOTA / Worldschool. Nos gustaría confirmar y activar nuestro acceso incluido a Typebridge, StarNet Quest y Amoxcalli." : "We are already enrolled in the Universal One / LIOTA / Worldschool ecosystem. Please confirm and activate our included Typebridge, StarNet Quest and Amoxcalli access."),
  };
  return {
    tool,
    term,
    title,
    subject: isSpanish ? `Licencia ${termLabel} · ${title}` : `${termLabel} license · ${title}`,
    message: isSpanish
      ? `Somos una familia homeschool y nos interesa una licencia ${termLabel} de ${title}. Por favor, envíen el precio y confirmen a quién cubre la licencia, sus fechas de vigencia, cómo activar el acceso y las condiciones de renovación antes de comprar.`
      : `We are a homeschool family interested in ${term === "semester" ? "a" : "an"} ${termLabel} license for ${title}. Please send the price and confirm who the license covers, its validity dates, how to activate access, and renewal terms before we purchase.`,
  };
}
