import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Link } from "wouter";
import {
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  Loader2,
  LogOut,
  ShieldCheck,
  Upload,
} from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import EnrollmentCountrySelect from "@/components/EnrollmentCountrySelect";
import EnrollmentIdentityOptions from "@/components/EnrollmentIdentityOptions";
import {
  ENROLLMENT_FILE_ACCEPT,
  ENROLLMENT_MAX_FILE_BYTES,
  ENROLLMENT_MAX_TOTAL_BYTES,
  enrollmentAccessInput,
  enrollmentProfileInput,
  getFullEnrollmentRequirements,
  type EnrollmentPacketSummary,
  type EnrollmentProfile,
} from "@shared/fullEnrollment";
import { enrollmentChecklist } from "@/lib/admissionsJourney";
import { enrollmentLevels, getEnrollmentOrigin, type EnrollmentIdentityDocument } from "@shared/enrollmentRequirements";

const copy = {
  en: {
    eyebrow: "A private next step for your family",
    title: "Complete your enrollment file",
    intro:
      "Already sent an initial inquiry? Use your Lead ID and verify your email to prepare and send the enrollment documents. This is separate from the initial inquiry.",
    back: "Back to admissions",
    privacyTitle: "For your family and Admissions only",
    privacy:
      "Access is limited to this family's file and authorized Admissions staff. Identity, medical and psychological records belong here—not in public forms or unconfirmed messaging channels.",
    session:
      "Your verified session lasts up to one hour. Saved files stay on the server, so you can verify your email again and continue. Nothing from this form is saved to your browser's local storage.",
    privacyLink: "Read the privacy policy",
    help: "Questions about a document or an equivalent?",
    contact: "Contact Admissions",
    steps: [
      "Verify your email",
      "Save the school profile",
      "Upload and submit",
    ],
    loading: "Checking your private session…",
    loadError:
      "We couldn't load your file. No records are being displayed. Check your connection and try again.",
    retry: "Try again",
    reverify: "Verify email again",
    expired:
      "Your access has expired or is no longer valid. Verify your email again to recover the files already saved on the server.",
    accessTitle: "Open your family's file",
    accessIntro:
      "Enter the Lead ID from your initial inquiry and the same email address used for that inquiry. No Manus account or social sign-in is needed.",
    lead: "Lead ID",
    email: "Email used in your initial inquiry",
    noLead: "Don't have a Lead ID yet?",
    inquiry: "Send an initial inquiry",
    send: "Request verification code",
    sending: "Requesting code…",
    accessError:
      "We couldn't request access. Check the information and try again in a few minutes.",
    identityError: "Enter a Lead ID and a valid email address.",
    codeTitle: "Check your email",
    codeHint:
      "If the Lead ID and email match an active inquiry, a six-digit code will arrive by email. Check spam too. The code expires in 10 minutes; never share it.",
    code: "Six-digit verification code",
    verify: "Verify and continue",
    verifying: "Verifying…",
    codeError:
      "We couldn't verify this code. Check it, or request a new code if it has expired.",
    newCode: "Request a new code",
    changeIdentity: "Change Lead ID or email",
    profileTitle: "1. Confirm the school profile",
    profileIntro:
      "Answer every applicable question with Yes or No, then save. We use your saved answers—not unsaved changes—to determine the required files.",
    level: "School level",
    chooseLevel: "Choose a school level",
    categoryHint:
      "These are document checklist categories, not a guarantee of program availability. Admissions confirms applicable or equivalent documents.",
    psychology: "Does the student receive external psychological support?",
    transfer: "Is the student transferring from another education system?",
    uady: "Is this for 2nd or 3rd year of preparatory studies, UADY only?",
    uadyHint:
      "Admissions confirms whether these UADY-only conditions apply. This does not establish a UOIA–UADY affiliation or require these certificates from all students.",
    yes: "Yes",
    no: "No",
    save: "Save school profile",
    saving: "Saving profile…",
    saved: "School profile saved",
    answerAll:
      "Choose a level and answer every applicable question before saving.",
    unsaved:
      "You have unsaved profile changes. Save them before uploading or submitting; the checklist below still reflects the saved profile.",
    profileError:
      "We couldn't save the profile. Your changes have not been confirmed. Try again.",
    documentsTitle: "2. Upload the required documents",
    documentHint:
      "One file for each requirement: PDF, JPG or PNG, up to 10 MB each and 100 MB total. Combine multiple pages into one PDF before uploading.",
    noProfile:
      "Save the school profile first to see the applicable upload slots.",
    received: "files received",
    pending: "Pending file",
    upload: "Upload file",
    replace: "Replace file",
    remove: "Remove",
    removing: "Removing…",
    download: "Download saved file",
    uploading: "Uploading… please wait",
    uploadSuccess: "Received by the server",
    uploadError:
      "Receipt could not be confirmed. Refresh the saved file list before trying again.",
    removeError:
      "We couldn't remove this file. Refresh to confirm its current status.",
    refresh: "Refresh saved files",
    fileEmpty: "This file is empty. Choose a file with document content.",
    fileSize: "This file exceeds 10 MB. Choose a smaller file.",
    fileType: "Choose a PDF, JPG or PNG file with a matching file extension.",
    totalSize:
      "This would exceed the 100 MB total limit. Remove or replace a saved file first.",
    uploadRejected:
      "This upload was not accepted. Check the file format, size and requirement, then try again.",
    uploadConflict:
      "The saved file changed while you were working. Refresh the list before trying again.",
    throttled: "Too many requests. Wait a few minutes before trying again.",
    missing: "Still needed",
    ready: "All required files have been received",
    notVerified:
      "Ready means files have been received, not that their contents have been verified or that the student has been accepted or enrolled.",
    submitTitle: "3. Review and submit",
    accurate:
      "I confirm that the profile and documents are accurate and correspond to this student.",
    consent:
      "I authorize Admissions to review these documents for the enrollment process.",
    submit: "Submit complete enrollment file",
    submitting: "Submitting for review…",
    submitError:
      "Submission could not be confirmed. Refresh to check the file's status before trying again.",
    draft: "Draft · not submitted",
    changes_requested: "Changes requested",
    submitted: "Submitted · awaiting document review",
    verified: "Documents verified",
    submittedHint:
      "Your file has been submitted for review and is read-only. Admissions can request changes if needed. This is not confirmation of acceptance or final school enrollment.",
    verifiedHint:
      "Admissions has marked the documents as verified. This file is read-only; document verification is not acceptance or final school enrollment.",
    changesHint:
      "Admissions has requested changes. Update the profile or files as needed, review both confirmations, and submit the complete file again.",
    reviewNote: "Admissions review note",
    submittedOn: "Submitted",
    logout: "Close private session",
    logoutError:
      "We couldn't close the server session. Try again before leaving a shared device.",
    working: "Working…",
    genericError:
      "We couldn't complete this action. Refresh the file and try again.",
  },
  es: {
    eyebrow: "Un siguiente paso privado para tu familia",
    title: "Completa tu expediente de inscripción",
    intro:
      "¿Ya enviaste una consulta inicial? Usa tu Lead ID y verifica tu correo para preparar y enviar los documentos de inscripción. Este paso es independiente de la consulta inicial.",
    back: "Volver a Admisiones",
    privacyTitle: "Solo para tu familia y Admisiones",
    privacy:
      "El acceso se limita al expediente de esta familia y al personal autorizado de Admisiones. Los documentos de identidad, médicos y psicológicos van aquí, no en formularios públicos ni canales de mensajería no confirmados.",
    session:
      "Tu sesión verificada dura hasta una hora. Los archivos guardados permanecen en el servidor: puedes verificar tu correo de nuevo y continuar. Nada de este formulario se guarda en el almacenamiento local de tu navegador.",
    privacyLink: "Leer el aviso de privacidad",
    help: "¿Dudas sobre un documento o su equivalente?",
    contact: "Contacta a Admisiones",
    steps: ["Verifica tu correo", "Guarda el perfil escolar", "Sube y envía"],
    loading: "Comprobando tu sesión privada…",
    loadError:
      "No pudimos cargar tu expediente. No se muestran registros. Revisa tu conexión e inténtalo de nuevo.",
    retry: "Intentar de nuevo",
    reverify: "Verificar correo de nuevo",
    expired:
      "Tu acceso venció o ya no es válido. Verifica tu correo de nuevo para recuperar los archivos ya guardados en el servidor.",
    accessTitle: "Abre el expediente de tu familia",
    accessIntro:
      "Ingresa el Lead ID de tu consulta inicial y el mismo correo que usaste en ella. No necesitas una cuenta de Manus ni iniciar sesión en redes sociales.",
    lead: "Lead ID",
    email: "Correo usado en la consulta inicial",
    noLead: "¿Aún no tienes un Lead ID?",
    inquiry: "Enviar una consulta inicial",
    send: "Solicitar código de verificación",
    sending: "Solicitando código…",
    accessError:
      "No pudimos solicitar el acceso. Revisa los datos e inténtalo de nuevo en unos minutos.",
    identityError: "Ingresa un Lead ID y un correo válido.",
    codeTitle: "Revisa tu correo",
    codeHint:
      "Si el Lead ID y el correo coinciden con una consulta activa, recibirás un código de seis dígitos. Revisa también la carpeta de spam. El código vence en 10 minutos; no lo compartas.",
    code: "Código de verificación de seis dígitos",
    verify: "Verificar y continuar",
    verifying: "Verificando…",
    codeError:
      "No pudimos verificar este código. Revísalo o solicita uno nuevo si ya venció.",
    newCode: "Solicitar un código nuevo",
    changeIdentity: "Cambiar Lead ID o correo",
    profileTitle: "1. Confirma el perfil escolar",
    profileIntro:
      "Responde Sí o No a cada pregunta que aplique y guarda el perfil. Usamos las respuestas guardadas, no los cambios sin guardar, para determinar los archivos requeridos.",
    level: "Nivel escolar",
    chooseLevel: "Elige un nivel escolar",
    categoryHint:
      "Son categorías de documentos, no una garantía de disponibilidad de programas. Admisiones confirma los documentos aplicables o equivalentes.",
    psychology: "¿El estudiante recibe apoyo psicológico externo?",
    transfer: "¿El estudiante viene de otro sistema educativo?",
    uady: "¿Se trata de 2do o 3ro de preparatoria, solo UADY?",
    uadyHint:
      "Admisiones confirma si aplican estas condiciones exclusivas de UADY. Esto no establece una afiliación entre UOIA y UADY ni exige estas constancias a todos los estudiantes.",
    yes: "Sí",
    no: "No",
    save: "Guardar perfil escolar",
    saving: "Guardando perfil…",
    saved: "Perfil escolar guardado",
    answerAll:
      "Elige un nivel y responde cada pregunta aplicable antes de guardar.",
    unsaved:
      "Tienes cambios de perfil sin guardar. Guárdalos antes de subir o enviar; la lista sigue reflejando el perfil guardado.",
    profileError:
      "No pudimos guardar el perfil. Tus cambios no se han confirmado. Inténtalo de nuevo.",
    documentsTitle: "2. Sube los documentos requeridos",
    documentHint:
      "Un archivo por requisito: PDF, JPG o PNG, máximo 10 MB cada uno y 100 MB en total. Combina varias páginas en un solo PDF antes de subirlas.",
    noProfile:
      "Guarda primero el perfil escolar para ver los espacios de carga aplicables.",
    received: "archivos recibidos",
    pending: "Archivo pendiente",
    upload: "Subir archivo",
    replace: "Reemplazar archivo",
    remove: "Eliminar",
    removing: "Eliminando…",
    download: "Descargar archivo guardado",
    uploading: "Subiendo… espera, por favor",
    uploadSuccess: "Recibido por el servidor",
    uploadError:
      "No se pudo confirmar la recepción. Actualiza la lista de archivos guardados antes de intentarlo de nuevo.",
    removeError:
      "No pudimos eliminar este archivo. Actualiza para confirmar su estado actual.",
    refresh: "Actualizar archivos guardados",
    fileEmpty:
      "Este archivo está vacío. Elige un archivo con el contenido del documento.",
    fileSize: "Este archivo supera los 10 MB. Elige uno más pequeño.",
    fileType:
      "Elige un PDF, JPG o PNG con una extensión que coincida con el tipo de archivo.",
    totalSize:
      "Esto superaría el límite total de 100 MB. Elimina o reemplaza primero un archivo guardado.",
    uploadRejected:
      "No se aceptó la carga. Revisa el formato, tamaño y requisito, y vuelve a intentarlo.",
    uploadConflict:
      "El expediente guardado cambió mientras trabajabas. Actualiza la lista antes de intentarlo de nuevo.",
    throttled:
      "Demasiadas solicitudes. Espera unos minutos antes de intentarlo de nuevo.",
    missing: "Aún faltan",
    ready: "Se han recibido todos los archivos requeridos",
    notVerified:
      "Listo significa que los archivos se recibieron, no que su contenido esté verificado ni que el estudiante haya sido aceptado o inscrito.",
    submitTitle: "3. Revisa y envía",
    accurate:
      "Confirmo que el perfil y los documentos son correctos y corresponden a este estudiante.",
    consent:
      "Autorizo a Admisiones a revisar estos documentos para el proceso de inscripción.",
    submit: "Enviar expediente de inscripción completo",
    submitting: "Enviando a revisión…",
    submitError:
      "No se pudo confirmar el envío. Actualiza para comprobar el estado del expediente antes de intentarlo de nuevo.",
    draft: "Borrador · sin enviar",
    changes_requested: "Cambios solicitados",
    submitted: "Enviado · pendiente de revisión documental",
    verified: "Documentos verificados",
    submittedHint:
      "Tu expediente se envió a revisión y es de solo lectura. Admisiones puede solicitar cambios si es necesario. Esto no confirma la aceptación ni la inscripción escolar definitiva.",
    verifiedHint:
      "Admisiones marcó los documentos como verificados. El expediente es de solo lectura; la verificación documental no equivale a aceptación ni inscripción escolar definitiva.",
    changesHint:
      "Admisiones solicitó cambios. Actualiza el perfil o los archivos según sea necesario, revisa ambas confirmaciones y envía de nuevo el expediente completo.",
    reviewNote: "Nota de revisión de Admisiones",
    submittedOn: "Enviado",
    logout: "Cerrar sesión privada",
    logoutError:
      "No pudimos cerrar la sesión en el servidor. Inténtalo de nuevo antes de dejar un dispositivo compartido.",
    working: "Procesando…",
    genericError:
      "No pudimos completar esta acción. Actualiza el expediente e inténtalo de nuevo.",
  },
} as const;

type EnrollmentText = typeof copy.en | typeof copy.es;
export interface EnrollmentProfileDraft {
  schoolLevel: EnrollmentProfile["schoolLevel"] | "";
  countryOfOrigin?: string;
  identityDocument?: EnrollmentIdentityDocument | "";
  transfersFromOtherSystem: boolean | undefined;
  uadySecondOrThirdYear: boolean | undefined;
  externalPsychologicalSupport: boolean | undefined;
}

/** Undefined answers stay unanswered; an explicit No is a valid answer. */
export function enrollmentDraftToProfile(
  draft: EnrollmentProfileDraft
): EnrollmentProfile | null {
  if (
    !draft.schoolLevel ||
    typeof draft.externalPsychologicalSupport !== "boolean"
  )
    return null;
  if (
    draft.schoolLevel === "preparatory" &&
    (typeof draft.transfersFromOtherSystem !== "boolean" ||
      typeof draft.uadySecondOrThirdYear !== "boolean")
  )
    return null;
  const result = enrollmentProfileInput.safeParse({
    schoolLevel: draft.schoolLevel,
    ...(draft.countryOfOrigin !== undefined ? { countryOfOrigin: draft.countryOfOrigin === "Other" ? "" : draft.countryOfOrigin.trim() } : {}),
    ...(draft.countryOfOrigin !== undefined && getEnrollmentOrigin(draft.countryOfOrigin) !== "MX" ? { identityDocument: draft.identityDocument || undefined } : {}),
    externalPsychologicalSupport: draft.externalPsychologicalSupport,
    transfersFromOtherSystem:
      draft.schoolLevel === "preparatory"
        ? draft.transfersFromOtherSystem
        : false,
    uadySecondOrThirdYear:
      draft.schoolLevel === "preparatory" ? draft.uadySecondOrThirdYear : false,
  });
  return result.success ? result.data : null;
}

export function enrollmentDraftChangeLevel(
  draft: EnrollmentProfileDraft,
  schoolLevel: EnrollmentProfileDraft["schoolLevel"]
): EnrollmentProfileDraft {
  if (schoolLevel === draft.schoolLevel) return draft;
  return {
    ...draft,
    schoolLevel,
    transfersFromOtherSystem: schoolLevel === "preparatory" ? undefined : false,
    uadySecondOrThirdYear: schoolLevel === "preparatory" ? undefined : false,
  };
}

export function enrollmentProfilesEqual(
  a: EnrollmentProfile | null,
  b: EnrollmentProfile | null
): boolean {
  return (
    !!a &&
    !!b &&
    a.schoolLevel === b.schoolLevel &&
    a.countryOfOrigin === b.countryOfOrigin &&
    a.identityDocument === b.identityDocument &&
    a.transfersFromOtherSystem === b.transfersFromOtherSystem &&
    a.uadySecondOrThirdYear === b.uadySecondOrThirdYear &&
    a.externalPsychologicalSupport === b.externalPsychologicalSupport
  );
}

export function enrollmentCanSubmit(
  packet: EnrollmentPacketSummary,
  profileUnchanged: boolean,
  busy: boolean,
  accurate: boolean,
  consent: boolean
): boolean {
  return (
    (packet.status === "draft" || packet.status === "changes_requested") &&
    packet.profile !== null &&
    packet.ready &&
    packet.missingRequirementIds.length === 0 &&
    profileUnchanged &&
    !busy &&
    accurate &&
    consent
  );
}

export function enrollmentFileIssue(
  file: Pick<File, "name" | "type" | "size">,
  packet: EnrollmentPacketSummary,
  requirementId: string
): "fileEmpty" | "fileSize" | "fileType" | "totalSize" | null {
  if (file.size <= 0) return "fileEmpty";
  if (file.size > ENROLLMENT_MAX_FILE_BYTES) return "fileSize";
  const extension = file.name.split(".").pop()?.toLowerCase();
  const allowed: Record<string, string> = {
    pdf: "application/pdf",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
  };
  if (
    !extension ||
    !allowed[extension] ||
    (file.type && file.type !== allowed[extension])
  )
    return "fileType";
  const otherBytes = packet.documents
    .filter(document => document.requirementId !== requirementId)
    .reduce((sum, document) => sum + document.sizeBytes, 0);
  return otherBytes + file.size > ENROLLMENT_MAX_TOTAL_BYTES
    ? "totalSize"
    : null;
}

function errorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || !error || !("data" in error))
    return undefined;
  const data = error.data;
  return typeof data === "object" &&
    data &&
    "code" in data &&
    typeof data.code === "string"
    ? data.code
    : undefined;
}

function Notice({
  children,
  error = false,
}: {
  children: React.ReactNode;
  error?: boolean;
}) {
  return (
    <div
      role={error ? "alert" : "status"}
      className={`rounded-xl border p-4 text-sm leading-6 ${error ? "border-red-200 bg-red-50 text-red-900" : "border-emerald-200 bg-emerald-50 text-emerald-950"}`}
    >
      {children}
    </div>
  );
}
const inputClass =
  "mt-2 min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-60";
const primaryClass =
  "min-h-11 h-auto whitespace-normal bg-emerald-800 px-5 py-3 text-white hover:bg-emerald-900 active:scale-[0.98]";
const secondaryClass =
  "min-h-11 h-auto whitespace-normal border-slate-300 bg-white px-4 py-2 text-slate-800 hover:bg-emerald-50 hover:text-emerald-950";
const linkClass =
  "inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-emerald-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700";

function BooleanQuestion({
  name,
  label,
  value,
  disabled,
  onChange,
  text,
}: {
  name: string;
  label: string;
  value: boolean | undefined;
  disabled: boolean;
  onChange: (value: boolean) => void;
  text: EnrollmentText;
}) {
  return (
    <fieldset
      className="min-w-0 rounded-xl border border-slate-200 p-4"
      disabled={disabled}
    >
      <legend className="px-1 text-sm font-semibold leading-6 text-slate-900">
        {label}
      </legend>
      <div className="flex flex-wrap gap-3">
        {[true, false].map(answer => (
          <label
            key={String(answer)}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm ${value === answer ? "border-emerald-600 bg-emerald-50 text-emerald-950" : "border-slate-200 bg-white text-slate-800"}`}
          >
            <input
              type="radio"
              name={name}
              value={String(answer)}
              checked={value === answer}
              required
              onChange={() => onChange(answer)}
              className="size-4 accent-emerald-700"
            />
            {answer ? text.yes : text.no}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export interface EnrollmentWorkspaceProps {
  packet: EnrollmentPacketSummary;
  isSpanish: boolean;
  busy?: boolean;
  operation?: "profile" | "upload" | "remove" | "submit" | "logout" | null;
  error?: string | null;
  onSaveProfile: (profile: EnrollmentProfile) => Promise<void>;
  onUpload: (file: File, requirementId: string) => Promise<void>;
  onRemove: (documentId: string) => Promise<void>;
  onSubmit: () => Promise<void>;
  onRefresh: () => void;
  onLogout: () => void;
}

/** No authentication hooks: can be server-rendered in UI tests with a trusted packet. */
export function EnrollmentWorkspace({
  packet,
  isSpanish,
  busy = false,
  operation = null,
  error,
  onSaveProfile,
  onUpload,
  onRemove,
  onSubmit,
  onRefresh,
  onLogout,
}: EnrollmentWorkspaceProps) {
  const language = isSpanish ? "es" : "en";
  const text = copy[language];
  const id = useId();
  const [draft, setDraft] = useState<EnrollmentProfileDraft>(
    () =>
      packet.profile ?? {
        schoolLevel: "",
        countryOfOrigin: packet.countryOfOrigin ?? "",
        identityDocument: "",
        transfersFromOtherSystem: undefined,
        uadySecondOrThirdYear: undefined,
        externalPsychologicalSupport: undefined,
      }
  );
  const [accurate, setAccurate] = useState(false);
  const [consent, setConsent] = useState(false);
  const [slotState, setSlotState] = useState<
    Record<
      string,
      {
        state: "uploading" | "success" | "error";
        fileName?: string;
        error?: string;
      }
    >
  >({});
  const [removingId, setRemovingId] = useState<string | null>(null);
  // Uploads change revision but must not overwrite an unsaved profile on refetch.
  const savedProfileKey = JSON.stringify(packet.profile);
  useEffect(() => {
    setDraft(
      packet.profile ?? {
        schoolLevel: "",
        countryOfOrigin: packet.countryOfOrigin ?? "",
        identityDocument: "",
        transfersFromOtherSystem: undefined,
        uadySecondOrThirdYear: undefined,
        externalPsychologicalSupport: undefined,
      }
    );
    setAccurate(false);
    setConsent(false);
    setSlotState({});
  }, [packet.id, savedProfileKey]);
  useEffect(() => {
    setAccurate(false);
    setConsent(false);
  }, [packet.revision]);
  const proposedProfile = enrollmentDraftToProfile(draft);
  const unchanged = enrollmentProfilesEqual(proposedProfile, packet.profile);
  const editable =
    packet.status === "draft" || packet.status === "changes_requested";
  const requirements = packet.profile
    ? getFullEnrollmentRequirements(packet.profile)
    : [];
  const missing = new Set(packet.missingRequirementIds);
  const received = requirements.filter(
    requirement =>
      !missing.has(requirement.id) &&
      packet.documents.some(
        document => document.requirementId === requirement.id
      )
  ).length;
  const uploadActive = Object.values(slotState).some(
    slot => slot.state === "uploading"
  );
  const active = busy || uploadActive;
  const disabled = active || !editable;
  const canSubmit = enrollmentCanSubmit(
    packet,
    unchanged,
    active,
    accurate,
    consent
  );
  const changeDraft = (next: EnrollmentProfileDraft) => {
    setDraft(next);
    setAccurate(false);
    setConsent(false);
  };

  async function uploadFile(file: File, requirementId: string) {
    if (disabled || !unchanged || !packet.profile) return;
    setAccurate(false);
    setConsent(false);
    const issue = enrollmentFileIssue(file, packet, requirementId);
    if (issue) {
      setSlotState(previous => ({
        ...previous,
        [requirementId]: {
          state: "error",
          fileName: file.name,
          error: text[issue],
        },
      }));
      return;
    }
    setSlotState(previous => ({
      ...previous,
      [requirementId]: { state: "uploading", fileName: file.name },
    }));
    try {
      await onUpload(file, requirementId);
      setSlotState(previous => ({
        ...previous,
        [requirementId]: { state: "success" },
      }));
    } catch {
      setSlotState(previous => ({
        ...previous,
        [requirementId]: {
          state: "error",
          fileName: file.name,
          error: text.uploadError,
        },
      }));
    }
  }

  return (
    <div
      translate="no"
      lang={language}
      className="notranslate min-w-0 space-y-6 text-slate-900"
    >
      <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="break-words text-sm text-slate-600">
              Lead ID:{" "}
              <span className="font-semibold text-slate-900">
                {packet.leadId}
              </span>
            </p>
            <h2 className="mt-1 break-words text-xl font-bold text-slate-950">
              {packet.studentName}
            </h2>
            <p
              className="mt-3 inline-block rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-950"
              role="status"
            >
              {text[packet.status]}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className={secondaryClass}
            disabled={active}
            onClick={onLogout}
          >
            <LogOut aria-hidden="true" />
            {operation === "logout" ? text.working : text.logout}
          </Button>
        </div>
        {packet.submittedAtMs !== null && (
          <p className="mt-3 text-sm text-slate-600">
            {text.submittedOn}:{" "}
            {new Date(packet.submittedAtMs).toLocaleString(
              language === "es" ? "es-MX" : "en-US"
            )}
          </p>
        )}
        {packet.status !== "draft" && (
          <p className="mt-3 text-sm leading-6 text-slate-700">
            {packet.status === "verified"
              ? text.verifiedHint
              : packet.status === "submitted"
                ? text.submittedHint
                : text.changesHint}
          </p>
        )}
        {packet.reviewNote && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
            <h3 className="text-sm font-bold">{text.reviewNote}</h3>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">
              {packet.reviewNote}
            </p>
          </div>
        )}
      </section>
      <section aria-labelledby={`${id}-journey-title`} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 id={`${id}-journey-title`} className="text-xl font-bold text-slate-950">{isSpanish ? "Del expediente a la inscripción verificada" : "From application file to verified enrollment"}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{isSpanish ? "Este expediente solo confirma los estados documentales que se muestran. Una carga, un recibo o un clic no confirma admisión, acuerdos financieros ni inscripción." : "This file confirms only the document states shown. An upload, receipt, or click does not confirm admission, financial arrangements, or enrollment."}</p>
        <dl className="mt-4 space-y-3">{enrollmentChecklist(packet.status, isSpanish).map(row => <div key={row.label} className="rounded-xl bg-slate-50 p-3"><dt className="font-semibold text-slate-900">{row.label}</dt><dd className="mt-1 text-sm leading-6 text-slate-700">{row.state}</dd></div>)}</dl>
        <p className="mt-4 text-sm leading-6 text-slate-600">{isSpanish ? "¿Familia actual o documentos anteriores pendientes de conciliación? Continúa con tu solicitud existente. Consulta a Admisiones antes de volver a solicitar admisión o reemplazar documentos." : "Returning family or older documents awaiting reconciliation? Continue with your existing application. Ask Admissions before reapplying or replacing documents."}</p>
        <a href="/portal" className={linkClass}>{isSpanish ? "Consultar estado de solicitud" : "Check application status"}</a>
      </section>
      {error && <Notice error>{error}</Notice>}
      <section
        aria-labelledby={`${id}-profile-title`}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2
          id={`${id}-profile-title`}
          className="text-xl font-bold text-slate-950"
        >
          {text.profileTitle}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {text.profileIntro}
        </p>
        <form
          className="mt-5 space-y-5"
          onSubmit={event => {
            event.preventDefault();
            if (!disabled && proposedProfile && !unchanged)
              void onSaveProfile(proposedProfile).catch(() => undefined);
          }}
        >
          <EnrollmentCountrySelect id={`${id}-country`} value={draft.countryOfOrigin ?? "Mexico"}
            language={language} required disabled={disabled}
            onChange={countryOfOrigin => changeDraft({ ...draft, countryOfOrigin, identityDocument: "" })} />
          <EnrollmentIdentityOptions id={`${id}-identity`} country={draft.countryOfOrigin ?? "Mexico"}
            language={language} value={draft.identityDocument ?? ""} required disabled={disabled}
            onChange={identityDocument => changeDraft({ ...draft, identityDocument })} />
          {editable && packet.profile && !unchanged && <p className="text-sm leading-6 text-slate-600">
            {language === "es" ? "Al guardar un cambio de país o tipo de documento, los archivos que ya no correspondan dejan de formar parte del expediente. Los documentos comunes se conservan. Sube el nuevo documento requerido antes de enviar." : "When you save a country or document-type change, files for categories that no longer apply are removed from this file's checklist. Shared documents are retained. Upload the newly required document before submitting."}
          </p>}
          <div>
            <label htmlFor={`${id}-level`} className="text-sm font-semibold">
              {text.level}
            </label>
            <select
              id={`${id}-level`}
              value={draft.schoolLevel}
              required
              disabled={disabled}
              aria-describedby={`${id}-level-help`}
              className={inputClass}
              onChange={event => {
                const level =
                  enrollmentLevels.find(
                    row => row.id === event.currentTarget.value
                  )?.id ?? "";
                changeDraft(enrollmentDraftChangeLevel(draft, level));
              }}
            >
              <option value="">{text.chooseLevel}</option>
              {enrollmentLevels.map(level => (
                <option key={level.id} value={level.id}>
                  {level.label[language]}
                </option>
              ))}
            </select>
            <p
              id={`${id}-level-help`}
              className="mt-2 text-sm leading-5 text-slate-600"
            >
              {text.categoryHint}
            </p>
          </div>
          <BooleanQuestion
            name={`${id}-psychology`}
            label={text.psychology}
            value={draft.externalPsychologicalSupport}
            disabled={disabled}
            onChange={externalPsychologicalSupport =>
              changeDraft({ ...draft, externalPsychologicalSupport })
            }
            text={text}
          />
          {draft.schoolLevel === "preparatory" && (
            <>
              <BooleanQuestion
                name={`${id}-transfer`}
                label={text.transfer}
                value={draft.transfersFromOtherSystem}
                disabled={disabled}
                onChange={transfersFromOtherSystem =>
                  changeDraft({ ...draft, transfersFromOtherSystem })
                }
                text={text}
              />
              <BooleanQuestion
                name={`${id}-uady`}
                label={text.uady}
                value={draft.uadySecondOrThirdYear}
                disabled={disabled}
                onChange={uadySecondOrThirdYear =>
                  changeDraft({ ...draft, uadySecondOrThirdYear })
                }
                text={text}
              />
              <p className="rounded-xl bg-stone-50 p-3 text-sm leading-6 text-slate-600">
                {text.uadyHint}
              </p>
            </>
          )}
          {editable && (
            <>
              {!proposedProfile && (
                <p className="text-sm leading-6 text-slate-600">
                  {text.answerAll}
                </p>
              )}
              {packet.profile && !unchanged && <Notice>{text.unsaved}</Notice>}
              <Button
                type="submit"
                className={primaryClass}
                disabled={disabled || !proposedProfile || unchanged}
              >
                {operation === "profile" ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden="true" />
                    {text.saving}
                  </>
                ) : unchanged ? (
                  <>
                    <CheckCircle2 aria-hidden="true" />
                    {text.saved}
                  </>
                ) : (
                  text.save
                )}
              </Button>
            </>
          )}
        </form>
      </section>
      <section
        aria-labelledby={`${id}-documents-title`}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2
            id={`${id}-documents-title`}
            className="text-xl font-bold text-slate-950"
          >
            {text.documentsTitle}
          </h2>
          <Button
            type="button"
            variant="outline"
            className={secondaryClass}
            disabled={active}
            onClick={onRefresh}
          >
            {text.refresh}
          </Button>
        </div>
        <p
          id={`${id}-file-help`}
          className="mt-2 text-sm leading-6 text-slate-600"
        >
          {text.documentHint}
        </p>
        {!packet.profile ? (
          <p className="mt-5 rounded-xl bg-stone-50 p-4 text-sm text-slate-700">
            {text.noProfile}
          </p>
        ) : (
          <>
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p
                className="text-sm font-bold text-emerald-950"
                aria-live="polite"
              >
                {received} / {requirements.length} {text.received}
              </p>
              <progress
                value={received}
                max={Math.max(1, requirements.length)}
                aria-label={text.received}
                className="mt-2 h-2 w-full accent-emerald-700"
              />
              <p className="mt-2 text-sm leading-6 text-emerald-950">
                {text.notVerified}
              </p>
            </div>
            <ul className="mt-5 grid min-w-0 list-none gap-4 md:grid-cols-2">
              {requirements.map(requirement => {
                const document = packet.documents.find(
                  row => row.requirementId === requirement.id
                );
                const slot = slotState[requirement.id];
                const receivedOnServer =
                  !!document && !missing.has(requirement.id);
                const fileId = `${id}-${requirement.id}`;
                return (
                  <li
                    key={requirement.id}
                    className={`min-w-0 rounded-xl border p-4 ${receivedOnServer ? "border-emerald-200 bg-[#fcfffd]" : "border-slate-200 bg-white"}`}
                  >
                    <h3 className="break-words text-sm font-bold leading-6 text-slate-950">
                      {requirement.label[language]}
                    </h3>
                    {requirement.condition && (
                      <p className="mt-1 text-xs leading-5 text-slate-600">
                        {requirement.condition[language]}
                      </p>
                    )}
                    <div
                      className="mt-3 text-sm"
                      aria-live="polite"
                      aria-atomic="true"
                    >
                      {slot?.state === "uploading" ? (
                        <p className="flex items-center gap-2 text-emerald-900">
                          <Loader2
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                          {text.uploading}
                        </p>
                      ) : receivedOnServer ? (
                        <p className="flex items-center gap-2 font-semibold text-emerald-800">
                          <FileCheck2 className="size-4" aria-hidden="true" />
                          {text.uploadSuccess}
                        </p>
                      ) : (
                        <p className="text-slate-600">{text.pending}</p>
                      )}
                      {slot?.state === "uploading" && (
                        <p className="mt-1 break-all text-xs text-slate-600">
                          {slot.fileName}
                        </p>
                      )}
                      {slot?.state === "error" && (
                        <div
                          role="alert"
                          className="mt-2 rounded-lg bg-red-50 p-3 text-red-900"
                        >
                          <p className="break-all text-xs">{slot.fileName}</p>
                          <p className="mt-1 text-sm leading-5">{slot.error}</p>
                        </div>
                      )}
                    </div>
                    {document && (
                      <div className="mt-3 min-w-0 text-xs leading-5 text-slate-600">
                        <p className="break-all font-medium text-slate-800">
                          {document.fileName}
                        </p>
                        <p>
                          {document.mimeType} ·{" "}
                          {(document.sizeBytes / (1024 * 1024)).toFixed(2)} MB
                        </p>
                        <p>
                          {new Date(document.uploadedAtMs).toLocaleString(
                            language === "es" ? "es-MX" : "en-US"
                          )}
                        </p>
                        <a
                          className={linkClass}
                          href={`/api/enrollment/documents/${encodeURIComponent(document.id)}`}
                          download
                          rel="noreferrer"
                        >
                          {text.download}
                        </a>
                      </div>
                    )}
                    {editable && (
                      <div className="mt-3 space-y-2">
                        <label
                          htmlFor={fileId}
                          className="flex items-center gap-2 text-sm font-semibold text-emerald-900"
                        >
                          <Upload className="size-4" aria-hidden="true" />
                          {document ? text.replace : text.upload}
                        </label>
                        <input
                          id={fileId}
                          type="file"
                          accept={ENROLLMENT_FILE_ACCEPT}
                          disabled={disabled || !packet.profile || !unchanged}
                          aria-label={`${document ? text.replace : text.upload}: ${requirement.label[language]}`}
                          aria-describedby={`${id}-file-help`}
                          className="block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-800 file:mr-2 file:rounded-md file:border-0 file:bg-emerald-50 file:px-2 file:py-2 file:text-emerald-900 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-emerald-700"
                          onChange={event => {
                            const file = event.currentTarget.files?.[0];
                            event.currentTarget.value = "";
                            if (file) void uploadFile(file, requirement.id);
                          }}
                        />
                        {document && (
                          <Button
                            type="button"
                            variant="outline"
                            className={secondaryClass}
                            disabled={disabled || !unchanged}
                            onClick={() => {
                              setRemovingId(document.id);
                              setAccurate(false);
                              setConsent(false);
                              void onRemove(document.id)
                                .then(() =>
                                  setSlotState(previous => {
                                    const next = { ...previous };
                                    delete next[requirement.id];
                                    return next;
                                  })
                                )
                                .catch(() => undefined)
                                .finally(() => setRemovingId(null));
                            }}
                          >
                            {operation === "remove" &&
                            removingId === document.id
                              ? text.removing
                              : text.remove}
                          </Button>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            {missing.size > 0 && (
              <div className="mt-5 rounded-xl bg-stone-50 p-4 text-sm text-slate-700">
                <h3 className="font-bold">{text.missing}</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {requirements
                    .filter(requirement => missing.has(requirement.id))
                    .map(requirement => (
                      <li key={requirement.id}>
                        {requirement.label[language]}
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </>
        )}
      </section>
      {editable && (
        <section
          aria-labelledby={`${id}-submit-title`}
          className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h2
            id={`${id}-submit-title`}
            className="text-xl font-bold text-slate-950"
          >
            {text.submitTitle}
          </h2>
          {packet.ready && (
            <p className="mt-3 font-semibold text-emerald-800">{text.ready}</p>
          )}
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {text.notVerified}
          </p>
          <div className="mt-4 space-y-3">
            <label className="flex min-h-11 items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm leading-6">
              <input
                type="checkbox"
                checked={accurate}
                disabled={active || !unchanged}
                onChange={event => setAccurate(event.currentTarget.checked)}
                className="mt-1 size-4 shrink-0 accent-emerald-700"
              />
              {text.accurate}
            </label>
            <label className="flex min-h-11 items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm leading-6">
              <input
                type="checkbox"
                checked={consent}
                disabled={active || !unchanged}
                onChange={event => setConsent(event.currentTarget.checked)}
                className="mt-1 size-4 shrink-0 accent-emerald-700"
              />
              {text.consent}
            </label>
          </div>
          <Button
            type="button"
            className={`${primaryClass} mt-5 w-full sm:w-auto`}
            disabled={!canSubmit}
            onClick={() => {
              if (canSubmit) void onSubmit().catch(() => undefined);
            }}
          >
            {operation === "submit" ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                {text.submitting}
              </>
            ) : (
              text.submit
            )}
          </Button>
        </section>
      )}
    </div>
  );
}

export default function Enrollment() {
  const { language } = useLanguage();
  const text = copy[language];
  const id = useId();
  const utils = trpc.useUtils();
  const mine = trpc.enrollment.getMine.useQuery(undefined, {
    retry: false,
    staleTime: 0,
  });
  const requestAccess = trpc.enrollment.requestAccess.useMutation();
  const verifyAccess = trpc.enrollment.verifyAccess.useMutation();
  const saveProfile = trpc.enrollment.saveProfile.useMutation();
  const removeDocument = trpc.enrollment.removeDocument.useMutation();
  const submit = trpc.enrollment.submit.useMutation();
  const logout = trpc.enrollment.logout.useMutation();
  const [leadId, setLeadId] = useState(() =>
    typeof window === "undefined"
      ? ""
      : (new URLSearchParams(window.location.search).get("leadId") ?? "").slice(
          0,
          32
        )
  );
  const [email, setEmail] = useState("");
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [accessError, setAccessError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [openingSession, setOpeningSession] = useState(false);
  const accessLock = useRef(false);
  const [operation, setOperation] =
    useState<EnrollmentWorkspaceProps["operation"]>(null);
  const operationLock = useRef(false);
  const hadSession = useRef(false);
  const mounted = useRef(true);
  const uploadAbort = useRef<AbortController | null>(null);
  const accessBusy =
    requestAccess.isPending || verifyAccess.isPending || openingSession;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      uploadAbort.current?.abort();
    };
  }, []);

  async function clearPrivateCache() {
    await utils.enrollment.getMine.cancel();
    utils.enrollment.getMine.setData(undefined, null);
    saveProfile.reset();
    removeDocument.reset();
    submit.reset();
    verifyAccess.reset();
    requestAccess.reset();
  }
  async function expireSession() {
    hadSession.current = false;
    setExpired(true);
    setChallengeId(null);
    setCode("");
    setActionError(null);
    await clearPrivateCache();
  }
  useEffect(() => {
    if (mine.data && !mine.isError) {
      hadSession.current = true;
      setExpired(false);
    } else if (
      (mine.data === null && hadSession.current) ||
      errorCode(mine.error) === "UNAUTHORIZED" ||
      errorCode(mine.error) === "FORBIDDEN"
    )
      void expireSession();
  }, [mine.data, mine.error, mine.isError]);

  async function acceptPacket(packet: EnrollmentPacketSummary) {
    if (!mounted.current) return;
    await utils.enrollment.getMine.cancel();
    utils.enrollment.getMine.setData(undefined, packet);
    void utils.enrollment.getMine.invalidate();
  }
  async function runOperation(
    kind: NonNullable<EnrollmentWorkspaceProps["operation"]>,
    work: () => Promise<void>,
    failureMessage: string
  ) {
    if (operationLock.current)
      throw new Error("An enrollment action is already in progress.");
    operationLock.current = true;
    setOperation(kind);
    setActionError(null);
    try {
      await work();
    } catch (error) {
      if (
        errorCode(error) === "UNAUTHORIZED" ||
        errorCode(error) === "FORBIDDEN"
      )
        await expireSession();
      else if (mounted.current)
        setActionError(
          error instanceof UploadRequestError
            ? error.safeMessage
            : errorCode(error) === "TOO_MANY_REQUESTS"
              ? text.throttled
              : errorCode(error) === "CONFLICT"
                ? text.uploadConflict
                : failureMessage
        );
      if (kind !== "logout") void utils.enrollment.getMine.invalidate();
      throw error;
    } finally {
      operationLock.current = false;
      if (mounted.current) setOperation(null);
    }
  }
  async function sendCode(event?: FormEvent) {
    event?.preventDefault();
    if (accessBusy || accessLock.current || operationLock.current) return;
    setAccessError(null);
    setCode("");
    const parsed = enrollmentAccessInput.safeParse({ leadId, email, language });
    if (!parsed.success) {
      setAccessError(text.identityError);
      return;
    }
    setChallengeId(null);
    accessLock.current = true;
    try {
      const result = await requestAccess.mutateAsync(parsed.data);
      setChallengeId(result.challengeId);
    } catch (error) {
      setAccessError(
        errorCode(error) === "TOO_MANY_REQUESTS"
          ? text.throttled
          : text.accessError
      );
    } finally {
      accessLock.current = false;
    }
  }
  async function verifyCode(event: FormEvent) {
    event.preventDefault();
    if (
      accessBusy ||
      accessLock.current ||
      !challengeId ||
      !/^\d{6}$/.test(code)
    )
      return;
    setAccessError(null);
    accessLock.current = true;
    try {
      await verifyAccess.mutateAsync({ challengeId, code });
      setOpeningSession(true);
      setCode("");
      setChallengeId(null);
      setEmail("");
      setExpired(false);
      setActionError(null);
      await utils.enrollment.getMine.cancel();
      utils.enrollment.getMine.setData(undefined, null);
      await utils.enrollment.getMine.invalidate();
    } catch {
      setCode("");
      setAccessError(text.codeError);
    } finally {
      accessLock.current = false;
      if (mounted.current) setOpeningSession(false);
    }
  }

  async function upload(file: File, requirementId: string) {
    await runOperation(
      "upload",
      async () => {
        const body = new FormData();
        body.append("file", file);
        body.append("requirementId", requirementId);
        const controller = new AbortController();
        uploadAbort.current = controller;
        const timeout = setTimeout(() => controller.abort(), 120_000);
        try {
          // The only raw fetch exception is the authenticated multipart file stream.
          const response = await fetch("/api/enrollment/upload", {
            method: "POST",
            body,
            credentials: "include",
            signal: controller.signal,
          });
          if (response.status === 401 || response.status === 403) {
            await expireSession();
            throw new UploadRequestError(text.expired);
          }
          if (!response.ok)
            throw new UploadRequestError(
              response.status === 429
                ? text.throttled
                : response.status === 409
                  ? text.uploadConflict
                  : response.status === 413 ||
                      response.status === 415 ||
                      response.status === 400
                    ? text.uploadRejected
                    : text.uploadError
            );
          const packet: EnrollmentPacketSummary = await response.json();
          if (
            !packet ||
            typeof packet.id !== "string" ||
            !Array.isArray(packet.documents) ||
            typeof packet.ready !== "boolean"
          )
            throw new UploadRequestError(text.uploadError);
          await acceptPacket(packet);
        } finally {
          clearTimeout(timeout);
          uploadAbort.current = null;
        }
      },
      text.uploadError
    );
  }

  const packet = !mine.isError ? mine.data : null;
  const loadFailed =
    mine.isError &&
    errorCode(mine.error) !== "UNAUTHORIZED" &&
    errorCode(mine.error) !== "FORBIDDEN";
  return (
    <div className="min-h-screen bg-[#fffcf5] text-slate-900">
      <NavBar />
      <main
        translate="no"
        lang={language}
        className="notranslate mx-auto max-w-6xl px-4 pb-16 pt-28 sm:px-6 lg:pt-32"
      >
        <Link href="/apply" className={linkClass}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          {text.back}
        </Link>
        <header className="mt-6 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
            {text.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-slate-950 sm:text-4xl">
            {text.title}
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            {text.intro}
          </p>
        </header>
        <ol
          className="mt-7 grid list-none gap-3 sm:grid-cols-3"
          aria-label={text.title}
        >
          {text.steps.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-white p-3 text-sm font-semibold text-emerald-950"
            >
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-900"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-8 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
          <div className="min-w-0">
            {mine.isPending || openingSession ? (
              <Notice>
                <span className="flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  {text.loading}
                </span>
              </Notice>
            ) : loadFailed ? (
              <div className="space-y-4">
                <Notice error>{text.loadError}</Notice>
                <div className="flex flex-wrap gap-3">
                  <Button
                    className={primaryClass}
                    disabled={mine.isFetching}
                    onClick={() => void mine.refetch()}
                  >
                    {text.retry}
                  </Button>
                  <Button
                    variant="outline"
                    className={secondaryClass}
                    onClick={() => void expireSession()}
                  >
                    {text.reverify}
                  </Button>
                </div>
              </div>
            ) : packet ? (
              <EnrollmentWorkspace
                key={packet.id}
                packet={packet}
                isSpanish={language === "es"}
                busy={!!operation || mine.isFetching}
                operation={operation}
                error={actionError}
                onSaveProfile={profile =>
                  runOperation(
                    "profile",
                    async () =>
                      acceptPacket(await saveProfile.mutateAsync(profile)),
                    text.profileError
                  )
                }
                onUpload={upload}
                onRemove={documentId =>
                  runOperation(
                    "remove",
                    async () =>
                      acceptPacket(
                        await removeDocument.mutateAsync({ documentId })
                      ),
                    text.removeError
                  )
                }
                onSubmit={() =>
                  runOperation(
                    "submit",
                    async () =>
                      acceptPacket(
                        await submit.mutateAsync({
                          confirmAccurate: true,
                          consentToReview: true,
                        })
                      ),
                    text.submitError
                  )
                }
                onRefresh={() => {
                  if (!operationLock.current) {
                    setActionError(null);
                    void mine.refetch();
                  }
                }}
                onLogout={() => {
                  void runOperation(
                    "logout",
                    async () => {
                      await logout.mutateAsync();
                      hadSession.current = false;
                      await clearPrivateCache();
                      logout.reset();
                      setEmail("");
                      setLeadId("");
                      setChallengeId(null);
                      setCode("");
                      setExpired(false);
                      setAccessError(null);
                    },
                    text.logoutError
                  ).catch(() => undefined);
                }}
              />
            ) : (
              <section
                className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-7"
                aria-labelledby={`${id}-access-title`}
              >
                {expired && (
                  <div className="mb-5">
                    <Notice>{text.expired}</Notice>
                  </div>
                )}
                <h2
                  id={`${id}-access-title`}
                  className="text-xl font-bold text-slate-950"
                >
                  {challengeId ? text.codeTitle : text.accessTitle}
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {challengeId ? text.codeHint : text.accessIntro}
                </p>
                {accessError && (
                  <div className="mt-4">
                    <Notice error>{accessError}</Notice>
                  </div>
                )}
                {!challengeId ? (
                  <form className="mt-6 space-y-5" onSubmit={sendCode}>
                    <div>
                      <label
                        htmlFor={`${id}-lead`}
                        className="text-sm font-semibold"
                      >
                        {text.lead}
                      </label>
                      <input
                        id={`${id}-lead`}
                        value={leadId}
                        onChange={event => setLeadId(event.currentTarget.value)}
                        maxLength={32}
                        required
                        autoComplete="off"
                        disabled={accessBusy}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`${id}-email`}
                        className="text-sm font-semibold"
                      >
                        {text.email}
                      </label>
                      <input
                        id={`${id}-email`}
                        type="email"
                        value={email}
                        onChange={event => setEmail(event.currentTarget.value)}
                        maxLength={320}
                        required
                        autoComplete="email"
                        disabled={accessBusy}
                        className={inputClass}
                      />
                    </div>
                    <Button
                      type="submit"
                      className={`${primaryClass} w-full sm:w-auto`}
                      disabled={accessBusy}
                    >
                      {requestAccess.isPending ? (
                        <>
                          <Loader2
                            className="animate-spin"
                            aria-hidden="true"
                          />
                          {text.sending}
                        </>
                      ) : (
                        text.send
                      )}
                    </Button>
                  </form>
                ) : (
                  <form className="mt-6 space-y-5" onSubmit={verifyCode}>
                    <div>
                      <label
                        htmlFor={`${id}-code`}
                        className="text-sm font-semibold"
                      >
                        {text.code}
                      </label>
                      <input
                        id={`${id}-code`}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="[0-9]{6}"
                        maxLength={6}
                        value={code}
                        onChange={event =>
                          setCode(
                            event.currentTarget.value
                              .replace(/\D/g, "")
                              .slice(0, 6)
                          )
                        }
                        required
                        disabled={accessBusy}
                        className={`${inputClass} max-w-xs tracking-[0.2em]`}
                      />
                    </div>
                    <Button
                      type="submit"
                      className={primaryClass}
                      disabled={accessBusy || !/^\d{6}$/.test(code)}
                    >
                      {verifyAccess.isPending ? (
                        <>
                          <Loader2
                            className="animate-spin"
                            aria-hidden="true"
                          />
                          {text.verifying}
                        </>
                      ) : (
                        text.verify
                      )}
                    </Button>
                    <div className="flex flex-wrap gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        className={secondaryClass}
                        disabled={accessBusy}
                        onClick={() => void sendCode()}
                      >
                        {text.newCode}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className={secondaryClass}
                        disabled={accessBusy}
                        onClick={() => {
                          setChallengeId(null);
                          setCode("");
                          setAccessError(null);
                        }}
                      >
                        {text.changeIdentity}
                      </Button>
                    </div>
                  </form>
                )}
                <p className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-600">
                  {text.noLead}{" "}
                  <Link className={linkClass} href="/apply">
                    {text.inquiry}
                  </Link>
                </p>
              </section>
            )}
          </div>
          <aside className="min-w-0 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 lg:sticky lg:top-24">
            <ShieldCheck
              className="size-7 text-emerald-800"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-lg font-bold">{text.privacyTitle}</h2>
            <p className="mt-3 text-sm leading-6">{text.privacy}</p>
            <p className="mt-3 text-sm leading-6">{text.session}</p>
            <Link href="/privacy" className={`${linkClass} mt-2`}>
              {text.privacyLink}
            </Link>
            <div className="mt-5 border-t border-emerald-200 pt-4">
              <p className="text-sm leading-6">{text.help}</p>
              <Link href="/contact" className={linkClass}>
                {text.contact}
              </Link>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}

class UploadRequestError extends Error {
  constructor(readonly safeMessage: string) {
    super(safeMessage);
  }
}
