import { getEnrollmentOrigin, type EnrollmentIdentityDocument } from "@shared/enrollmentRequirements";

export function enrollmentIdentityHelp(country: string, language: "en" | "es") {
  const origin = getEnrollmentOrigin(country);
  if (origin === "UNKNOWN") return language === "es"
    ? "Elige el país de procedencia para ver los documentos de identidad correspondientes. No subas documentos en esta solicitud inicial."
    : "Choose the student's country of origin to see the applicable identity documents. Do not upload documents in this initial application.";
  if (origin === "MX") return language === "es"
    ? "Para México, prepara la CURP del estudiante y la identificación INE del tutor. Si necesitas presentar un documento equivalente, consulta a Admisiones."
    : "For Mexico, prepare the student's CURP and the guardian's INE identification. Ask Admissions if you need to provide an equivalent document.";
  return language === "es"
    ? "Esta lista no exige CURP ni INE mexicanas. Elige un pasaporte O una tarjeta de residencia permanente que pertenezca al estudiante; no necesitas ambos. El tutor puede presentar pasaporte o identificación oficial con foto. Son documentos de identidad para el expediente escolar, no una autorización de viaje o migratoria."
    : "This checklist does not require a Mexican CURP or INE. Choose the student's passport OR a permanent-resident card held by the student; both are not required. The guardian can provide a passport or government-issued photo ID. These are school identity records, not confirmation of travel or immigration authorization.";
}

export function enrollmentResidentCardLabel(country: string, language: "en" | "es") {
  const origin = getEnrollmentOrigin(country);
  if (origin === "US") return language === "es" ? "Tarjeta de residencia permanente de EE. UU. (Green Card)" : "U.S. permanent resident card (Green Card)";
  if (origin === "CA") return language === "es" ? "Tarjeta de residente permanente de Canadá (PR)" : "Canadian permanent resident (PR) card";
  return language === "es" ? "Tarjeta de residencia permanente" : "Permanent-resident card";
}

export default function EnrollmentIdentityOptions({ id, country, value, onChange, language, disabled = false, required = false }: {
  id: string; country: string; value: EnrollmentIdentityDocument | "";
  onChange: (value: EnrollmentIdentityDocument | "") => void;
  language: "en" | "es"; disabled?: boolean; required?: boolean;
}) {
  const origin = getEnrollmentOrigin(country);
  const showOptions = origin !== "MX" && origin !== "UNKNOWN";
  return <div className="min-w-0 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-slate-900">
    <p id={`${id}-help`} className="text-sm leading-6 text-emerald-950" role="status">{enrollmentIdentityHelp(country, language)}</p>
    {showOptions && <div className="mt-3">
      <label htmlFor={id} className="block text-sm font-semibold">{language === "es" ? "Documento de identidad del estudiante" : "Student identity document"}{required ? " *" : ""}</label>
      <select id={id} value={value} onChange={event => onChange(event.currentTarget.value as EnrollmentIdentityDocument | "")}
        disabled={disabled} required={required} aria-describedby={`${id}-help`}
        className="mt-2 min-h-11 w-full min-w-0 max-w-full rounded-lg border border-emerald-300 bg-white px-3 py-2 text-base text-slate-950 outline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-700 disabled:opacity-60">
        {required && <option value="">{language === "es" ? "Elige un documento" : "Choose one document"}</option>}
        <option value="passport">{language === "es" ? "Pasaporte" : "Passport"}</option>
        <option value="permanent-resident-card">{origin === "US" ? "Green Card (EE. UU. / U.S.)" : origin === "CA" ? (language === "es" ? "Tarjeta PR (Canadá)" : "PR card (Canada)") : (language === "es" ? "Residencia permanente" : "Permanent-resident card")}</option>
      </select>
      <p className="mt-2 text-sm leading-6 text-slate-700">{enrollmentResidentCardLabel(country, language)}{language === "es" ? ": solo si el estudiante la tiene; de lo contrario, elige pasaporte." : ": only if held by the student; otherwise choose passport."}</p>
    </div>}
  </div>;
}
