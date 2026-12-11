import { useId, useState } from "react";
import { Link } from "wouter";
import EnrollmentCountrySelect from "./EnrollmentCountrySelect";
import EnrollmentIdentityOptions from "./EnrollmentIdentityOptions";
import {
  enrollmentLevels,
  getEnrollmentRequirements,
  type EnrollmentLevel,
  type EnrollmentIdentityDocument,
} from "@/lib/enrollmentRequirements";

export interface EnrollmentRequirementsProps {
  isSpanish: boolean;
  country?: string;
  onCountryChange?: (country: string) => void;
}

const copy = {
  en: {
    eyebrow: "Enrollment preparation",
    heading: "What you’ll need to get started",
    intro: "Prepare identity records and, depending on the school level, documents from the previous school.",
    inquiry: "You can submit your initial inquiry without uploading documents.",
    inquiryDetail: "For now, provide only the contact and student information in the existing inquiry form. Admissions will confirm the applicable records and a secure delivery channel.",
    summary: "View enrollment document checklist",
    levelLabel: "School level",
    chooseLevel: "Choose a school level",
    categories: "These are checklist categories, not a guarantee of program availability. Admissions confirms which requirements apply.",
    commonHeading: "Shared documents to prepare",
    levelHeading: "Documents to prepare",
    commonHint: "Choose a level to see additional documents. The shared records and conditional psychology report are shown below.",
    prepare: "Prepare",
    conditional: "If applicable",
    uady: "Admissions confirms whether the UADY-only English and computing conditions apply. Listing them does not establish a UOIA–UADY affiliation or require these certificates from all UOIA students.",
    families: "International, online and returning families: ask Admissions which applicable or equivalent documents to prepare.",
    privacy: "Do not send identity, medical or psychological records through public forms or unconfirmed messaging channels. Wait for Admissions to confirm secure delivery.",
    help: "Need guidance?",
    contact: "Contact Admissions",
    complete: "Complete enrollment · Upload your documents",
    completeNote: "After your initial inquiry, verify your email and upload every required document before submitting your full enrollment file.",
  },
  es: {
    eyebrow: "Preparación para la inscripción",
    heading: "Qué necesitas para comenzar",
    intro: "Prepara los documentos de identidad y, según el nivel escolar, los documentos de la escuela anterior.",
    inquiry: "Puedes enviar tu consulta inicial sin subir documentos.",
    inquiryDetail: "Por ahora, proporciona solo los datos de contacto y del estudiante en el formulario de consulta existente. Admisiones confirmará los documentos aplicables y un canal seguro de entrega.",
    summary: "Ver lista de documentos de inscripción",
    levelLabel: "Nivel escolar",
    chooseLevel: "Elige un nivel escolar",
    categories: "Estas son categorías de la lista, no una garantía de disponibilidad de programas. Admisiones confirma qué requisitos aplican.",
    commonHeading: "Documentos comunes para preparar",
    levelHeading: "Documentos para preparar",
    commonHint: "Elige un nivel para ver los documentos adicionales. A continuación se muestran los documentos comunes y el reporte de psicología condicional.",
    prepare: "Prepara",
    conditional: "Si aplica",
    uady: "Admisiones confirma si aplican las condiciones de inglés y cómputo exclusivas de UADY. Incluirlas no establece una afiliación entre UOIA y UADY ni exige estas constancias a todos los estudiantes de UOIA.",
    families: "Familias internacionales, en línea y que regresan: consulten a Admisiones qué documentos aplicables o equivalentes deben preparar.",
    privacy: "No envíes documentos de identidad, médicos o psicológicos por formularios públicos ni canales de mensajería no confirmados. Espera a que Admisiones confirme una entrega segura.",
    help: "¿Necesitas orientación?",
    contact: "Contacta a Admisiones",
    complete: "Completar inscripción · Subir documentos",
    completeNote: "Después de tu consulta inicial, verifica tu correo y sube cada documento obligatorio antes de enviar tu expediente de inscripción completo.",
  },
} as const;

/** Preparation only: country may be shared with the inquiry, but no files or ID numbers are collected. */
export default function EnrollmentRequirements({ isSpanish, country, onCountryChange }: EnrollmentRequirementsProps) {
  const language = isSpanish ? "es" : "en";
  const text = copy[language];
  const instanceId = useId();
  const headingId = `${instanceId}-enrollment-heading`;
  const levelId = `${instanceId}-enrollment-level`;
  const levelHintId = `${instanceId}-enrollment-level-hint`;
  const checklistHeadingId = `${instanceId}-enrollment-checklist-heading`;
  const [selectedLevel, setSelectedLevel] = useState<EnrollmentLevel | "">("");
  const [localCountry, setLocalCountry] = useState(country ?? "");
  const [identityDocument, setIdentityDocument] = useState<EnrollmentIdentityDocument>("passport");
  // Without a parent change handler, country is an initial checklist-only value.
  const selectedCountry = onCountryChange ? (country ?? "") : localCountry;
  const requirements = getEnrollmentRequirements(selectedLevel || undefined, selectedCountry, identityDocument);
  const selectedCategory = enrollmentLevels.find((level) => level.id === selectedLevel);

  return (
    <section
      translate="no"
      lang={language}
      aria-labelledby={headingId}
      className="notranslate min-w-0 rounded-2xl border border-emerald-200 bg-[#fffcf5] p-5 text-slate-900 shadow-sm sm:p-6"
    >
      <header className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-emerald-800">
          {text.eyebrow}
        </p>
        <h2 id={headingId} className="mt-2 break-words text-xl font-bold leading-snug text-slate-950 sm:text-2xl">
          {text.heading}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-700">{text.intro}</p>
      </header>

      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm leading-6 text-emerald-950 sm:px-4">
        <p className="font-bold">{text.inquiry}</p>
        <p className="mt-1">{text.inquiryDetail}</p>
      </div>

      <div className="mt-4 space-y-4">
        <EnrollmentCountrySelect id={`${instanceId}-preparation-country`} value={selectedCountry}
          onChange={next => { setLocalCountry(next); onCountryChange?.(next); setIdentityDocument("passport"); }} language={language} />
        <EnrollmentIdentityOptions id={`${instanceId}-preparation-identity`} country={selectedCountry}
          value={identityDocument} onChange={value => setIdentityDocument(value || "passport")} language={language} />
      </div>

      {/* Native disclosure stays closed initially and keeps its native marker. */}
      <details className="mt-4 min-w-0 rounded-xl border border-emerald-200 bg-white text-slate-900">
        <summary className="min-h-11 cursor-pointer rounded-xl px-4 py-3 text-sm font-semibold leading-6 text-emerald-900 outline-offset-4 marker:text-emerald-700 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-700">
          {text.summary}
        </summary>

        <div className="min-w-0 border-t border-emerald-100 p-4">
          <label htmlFor={levelId} className="block text-sm font-semibold text-slate-900">
            {text.levelLabel}
          </label>
          {/* No name, required flag or form integration: this is only a display filter. */}
          <select
            id={levelId}
            value={selectedLevel}
            aria-describedby={levelHintId}
            onChange={(event) => {
              const level = enrollmentLevels.find((category) => category.id === event.currentTarget.value);
              setSelectedLevel(level?.id ?? "");
            }}
            className="mt-2 min-h-11 w-full min-w-0 max-w-full appearance-auto rounded-lg border border-emerald-300 bg-white px-3 py-2 text-base text-slate-950 outline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-700"
          >
            <option value="">{text.chooseLevel}</option>
            {enrollmentLevels.map((level) => (
              <option key={level.id} value={level.id}>{level.label[language]}</option>
            ))}
          </select>
          <p id={levelHintId} className="mt-2 text-sm leading-5 text-slate-600">
            {text.categories}
          </p>

          <h3
            id={checklistHeadingId}
            aria-live="polite"
            aria-atomic="true"
            className="mt-5 break-words text-sm font-bold leading-6 text-slate-950"
          >
            {selectedCategory
              ? `${text.levelHeading}: ${selectedCategory.label[language]}`
              : text.commonHeading}
          </h3>
          {!selectedLevel && (
            <p className="mt-1 text-sm leading-5 text-slate-600">{text.commonHint}</p>
          )}

          <ul aria-labelledby={checklistHeadingId} className="mt-3 grid min-w-0 list-none gap-2 md:grid-cols-2">
            {requirements.map((requirement) => {
              const conditional = requirement.status === "conditional";
              return (
                <li key={requirement.id} className="min-w-0 rounded-xl border border-slate-200 bg-white p-3">
                  <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold leading-5 ${conditional ? "bg-stone-100 text-stone-800" : "bg-emerald-50 text-emerald-900"}`}>
                    {conditional ? text.conditional : text.prepare}
                  </span>
                  <p className="mt-1.5 break-words text-sm font-semibold leading-5 text-slate-900">
                    {requirement.label[language]}
                  </p>
                  {requirement.condition && (
                    <p className="mt-1 break-words text-sm leading-5 text-slate-600">
                      {requirement.condition[language]}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>

          {selectedLevel === "preparatory" && (
            <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm leading-5 text-emerald-950">
              {text.uady}
            </p>
          )}

          <footer className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm leading-5 text-slate-700">
            <p>{text.families}</p>
            <p>{text.privacy}</p>
          </footer>
        </div>
      </details>

      <div className="mt-4 rounded-xl border border-emerald-200 bg-white p-4">
        <Link href="/enrollment" className="inline-flex min-h-11 items-center rounded-lg bg-emerald-800 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700">{text.complete}</Link>
        <p className="mt-2 text-sm leading-5 text-slate-600">{text.completeNote}</p>
      </div>

      <p className="mt-3 flex min-w-0 flex-wrap items-center gap-x-2 text-sm leading-6 text-slate-700">
        <span>{text.help}</span>
        <Link href="/contact" className="inline-flex min-h-11 items-center rounded-md font-semibold text-emerald-800 underline decoration-emerald-400 underline-offset-4 hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700">
          {text.contact}
        </Link>
      </p>
    </section>
  );
}
