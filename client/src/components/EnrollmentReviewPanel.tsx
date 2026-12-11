import { useEffect, useId, useState } from "react";
import { Download, FileCheck2, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import {
  getFullEnrollmentRequirements,
  type EnrollmentPacketSummary,
} from "@shared/fullEnrollment";
import {
  enrollmentLevels,
  enrollmentRequirements,
} from "@shared/enrollmentRequirements";

const copy = {
  en: {
    title: "Enrollment document file",
    privacy: "Private file · authorized Admissions review",
    loading: "Loading the enrollment file…",
    accessLoading: "Checking staff access…",
    denied:
      "An authorized admin or Admissions staff session is required to review this file.",
    accessError:
      "Staff access could not be confirmed. Sign in again or retry the access check.",
    noPacket:
      "No enrollment file yet. The initial inquiry is separate; the family must verify its email to start this file.",
    error:
      "We couldn't load the enrollment file. No document counts or records are being shown. Retry, or sign in again if your staff session expired.",
    retry: "Retry",
    draft: "Draft · not submitted",
    submitted: "Submitted · awaiting document review",
    changes_requested: "Changes requested",
    verified: "Documents verified",
    draftHint:
      "The family is still preparing this draft. Uploaded files do not mean the file has been submitted for review.",
    changesHint:
      "The file is editable by the family. Wait for a complete resubmission before marking documents verified.",
    submittedHint:
      "Submitted for document review. The family's file is read-only until changes are requested.",
    verifiedHint:
      "Documents have been marked verified; the family's file is read-only. Request changes to reopen it if a correction is needed.",
    noEnrollment:
      "Document verification is not acceptance or final school enrollment. These review actions do not change the admissions application's status.",
    received: "required files received",
    noProfile:
      "The family has not saved a school profile yet. Requirements and completeness are not available.",
    level: "School level",
    psychological: "External psychological support",
    transfer: "Transfer from another education system",
    uady: "2nd/3rd preparatory year, UADY only",
    yes: "Yes",
    no: "No",
    required: "Applicable document requirements",
    missing: "Missing file",
    fileReceived: "File received · contents require review",
    download: "Download for review",
    additional: "Other saved documents",
    additionalHint:
      "These saved files are not required by the current saved profile and do not contribute to completeness.",
    unnamed: "Unrecognized document requirement",
    submittedOn: "Submitted",
    note: "Review note for the family",
    noteHint:
      "Describe the requested corrections clearly. Avoid unnecessary sensitive details. This note is visible to the family.",
    previousNote: "Current review note",
    confirm:
      "I have reviewed the submitted documents and understand that verification is not final school enrollment.",
    request: "Request changes",
    verify: "Mark documents verified",
    working: "Saving review…",
    reviewError:
      "We couldn't save this review. The file may have changed or your staff access may have expired. Refresh before trying again.",
    reviewed: "Document review saved.",
    verifyHint:
      "Verification is available only for a complete, submitted file after the review confirmation is checked.",
  },
  es: {
    title: "Expediente documental de inscripción",
    privacy: "Expediente privado · revisión autorizada de Admisiones",
    loading: "Cargando el expediente de inscripción…",
    accessLoading: "Comprobando el acceso del personal…",
    denied:
      "Se requiere una sesión autorizada de administración o Admisiones para revisar este expediente.",
    accessError:
      "No se pudo confirmar el acceso del personal. Inicia sesión de nuevo o repite la comprobación.",
    noPacket:
      "Aún no hay expediente de inscripción. La consulta inicial es independiente; la familia debe verificar su correo para iniciar este expediente.",
    error:
      "No pudimos cargar el expediente de inscripción. No se muestran cantidades ni registros documentales. Reintenta o inicia sesión de nuevo si venció tu sesión del personal.",
    retry: "Reintentar",
    draft: "Borrador · sin enviar",
    submitted: "Enviado · pendiente de revisión documental",
    changes_requested: "Cambios solicitados",
    verified: "Documentos verificados",
    draftHint:
      "La familia todavía está preparando este borrador. Los archivos cargados no significan que el expediente se haya enviado a revisión.",
    changesHint:
      "La familia puede editar el expediente. Espera un nuevo envío completo antes de marcar los documentos como verificados.",
    submittedHint:
      "Enviado a revisión documental. El expediente es de solo lectura para la familia hasta que se soliciten cambios.",
    verifiedHint:
      "Los documentos se marcaron como verificados; el expediente es de solo lectura para la familia. Solicita cambios para reabrirlo si requiere una corrección.",
    noEnrollment:
      "La verificación documental no es aceptación ni inscripción escolar definitiva. Estas acciones no cambian el estado de la solicitud de Admisiones.",
    received: "archivos requeridos recibidos",
    noProfile:
      "La familia aún no guarda un perfil escolar. Los requisitos y el estado de completitud no están disponibles.",
    level: "Nivel escolar",
    psychological: "Apoyo psicológico externo",
    transfer: "Viene de otro sistema educativo",
    uady: "2do/3ro de preparatoria, solo UADY",
    yes: "Sí",
    no: "No",
    required: "Requisitos documentales aplicables",
    missing: "Archivo faltante",
    fileReceived: "Archivo recibido · requiere revisión del contenido",
    download: "Descargar para revisar",
    additional: "Otros documentos guardados",
    additionalHint:
      "Estos archivos no son requeridos por el perfil guardado actual y no cuentan para completar el expediente.",
    unnamed: "Requisito documental no reconocido",
    submittedOn: "Enviado",
    note: "Nota de revisión para la familia",
    noteHint:
      "Describe con claridad las correcciones solicitadas. Evita detalles sensibles innecesarios. La familia puede ver esta nota.",
    previousNote: "Nota de revisión actual",
    confirm:
      "He revisado los documentos enviados y entiendo que la verificación no es la inscripción escolar definitiva.",
    request: "Solicitar cambios",
    verify: "Marcar documentos como verificados",
    working: "Guardando revisión…",
    reviewError:
      "No pudimos guardar la revisión. El expediente pudo cambiar o tu acceso pudo vencer. Actualiza antes de intentarlo de nuevo.",
    reviewed: "Revisión documental guardada.",
    verifyHint:
      "La verificación solo está disponible para un expediente completo y enviado, después de marcar la confirmación de revisión.",
  },
} as const;

const secondaryClass =
  "min-h-11 h-auto whitespace-normal border-slate-300 bg-white px-4 py-2 text-slate-800 hover:bg-emerald-50 hover:text-emerald-950";
export function enrollmentReviewCanVerify(
  packet: EnrollmentPacketSummary,
  confirmed: boolean,
  busy: boolean
): boolean {
  return (
    packet.status === "submitted" &&
    packet.profile !== null &&
    packet.ready &&
    packet.missingRequirementIds.length === 0 &&
    confirmed &&
    !busy
  );
}
export function enrollmentReviewCanRequestChanges(
  packet: EnrollmentPacketSummary,
  busy: boolean
): boolean {
  return (
    !busy && (packet.status === "submitted" || packet.status === "verified")
  );
}

export interface EnrollmentReviewContentProps {
  packet: EnrollmentPacketSummary | null;
  isSpanish: boolean;
  note?: string;
  confirmed?: boolean;
  busy?: boolean;
  onNoteChange?: (note: string) => void;
  onConfirmChange?: (confirmed: boolean) => void;
  onReview?: (status: "changes_requested" | "verified") => void;
}

/** Pure presentation; no data fetching, auth cookies, storage URLs, or public records. */
export function EnrollmentReviewContent({
  packet,
  isSpanish,
  note = "",
  confirmed = false,
  busy = false,
  onNoteChange,
  onConfirmChange,
  onReview,
}: EnrollmentReviewContentProps) {
  const language = isSpanish ? "es" : "en";
  const text = copy[language];
  const id = useId();
  if (!packet)
    return (
      <p
        translate="no"
        lang={language}
        className="notranslate rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700"
      >
        {text.noPacket}
      </p>
    );
  const requirements = packet.profile
    ? getFullEnrollmentRequirements(packet.profile)
    : [];
  const requiredIds = new Set(requirements.map(requirement => requirement.id));
  const missing = new Set(packet.missingRequirementIds);
  const received = requirements.filter(
    requirement =>
      !missing.has(requirement.id) &&
      packet.documents.some(
        document => document.requirementId === requirement.id
      )
  ).length;
  const canVerify = enrollmentReviewCanVerify(packet, confirmed, busy);
  const canRequest = enrollmentReviewCanRequestChanges(packet, busy);
  const reviewable =
    packet.status === "submitted" || packet.status === "verified";
  const additional = packet.documents.filter(
    document => !requiredIds.has(document.requirementId)
  );
  const fileDetails = (
    document: EnrollmentPacketSummary["documents"][number]
  ) => (
    <div className="mt-2 min-w-0 text-xs leading-5 text-slate-600">
      <p className="break-all font-medium text-slate-900">
        {document.fileName}
      </p>
      <p>
        {document.mimeType} · {(document.sizeBytes / (1024 * 1024)).toFixed(2)}{" "}
        MB
      </p>
      <p>
        {new Date(document.uploadedAtMs).toLocaleString(
          language === "es" ? "es-MX" : "en-US"
        )}
      </p>
      <a
        href={`/api/enrollment/documents/${encodeURIComponent(document.id)}`}
        download
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-emerald-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      >
        <Download className="size-4" aria-hidden="true" />
        {text.download}
      </a>
    </div>
  );
  return (
    <div
      translate="no"
      lang={language}
      className="notranslate min-w-0 space-y-5 text-slate-900"
    >
      <header className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-emerald-900">
              Lead ID: {packet.leadId}
            </p>
            <h3 className="mt-1 break-words text-lg font-bold text-slate-950">
              {packet.studentName}
            </h3>
          </div>
          <p className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-emerald-900">
            {text[packet.status]}
          </p>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          {packet.status === "draft"
            ? text.draftHint
            : packet.status === "submitted"
              ? text.submittedHint
              : packet.status === "changes_requested"
                ? text.changesHint
                : text.verifiedHint}
        </p>
        {packet.submittedAtMs !== null && (
          <p className="mt-2 text-xs text-slate-600">
            {text.submittedOn}:{" "}
            {new Date(packet.submittedAtMs).toLocaleString(
              language === "es" ? "es-MX" : "en-US"
            )}
          </p>
        )}
      </header>
      <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">
        {text.noEnrollment}
      </p>
      {!packet.profile ? (
        <p className="rounded-xl bg-stone-50 p-4 text-sm leading-6 text-slate-700">
          {text.noProfile}
        </p>
      ) : (
        <>
          <dl className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-600">{text.level}</dt>
              <dd className="mt-1 font-semibold">
                {
                  enrollmentLevels.find(
                    level => level.id === packet.profile?.schoolLevel
                  )?.label[language]
                }
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">{isSpanish ? "País de procedencia del estudiante" : "Country the student is coming from"}</dt>
              <dd className="mt-1 font-semibold">{packet.profile.countryOfOrigin ?? (isSpanish ? "México · perfil anterior" : "Mexico · legacy profile")}</dd>
            </div>
            <div>
              <dt className="text-slate-600">{text.psychological}</dt>
              <dd className="mt-1 font-semibold">
                {packet.profile.externalPsychologicalSupport
                  ? text.yes
                  : text.no}
              </dd>
            </div>
            {packet.profile.schoolLevel === "preparatory" && (
              <>
                <div>
                  <dt className="text-slate-600">{text.transfer}</dt>
                  <dd className="mt-1 font-semibold">
                    {packet.profile.transfersFromOtherSystem
                      ? text.yes
                      : text.no}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-600">{text.uady}</dt>
                  <dd className="mt-1 font-semibold">
                    {packet.profile.uadySecondOrThirdYear ? text.yes : text.no}
                  </dd>
                </div>
              </>
            )}
          </dl>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
            <p className="text-sm font-bold">
              {received} / {requirements.length} {text.received}
            </p>
            <progress
              value={received}
              max={Math.max(1, requirements.length)}
              aria-label={text.received}
              className="mt-2 h-2 w-full accent-emerald-700"
            />
          </div>
          <section aria-labelledby={`${id}-requirements`}>
            <h4 id={`${id}-requirements`} className="text-sm font-bold">
              {text.required}
            </h4>
            <ul className="mt-3 grid min-w-0 list-none gap-3 sm:grid-cols-2">
              {requirements.map(requirement => {
                const document = packet.documents.find(
                  row => row.requirementId === requirement.id
                );
                const fileReceived = !!document && !missing.has(requirement.id);
                return (
                  <li
                    key={requirement.id}
                    className={`min-w-0 rounded-xl border bg-white p-4 ${fileReceived ? "border-emerald-200" : "border-amber-200"}`}
                  >
                    <p className="break-words text-sm font-semibold leading-6">
                      {requirement.label[language]}
                    </p>
                    {requirement.condition && (
                      <p className="mt-1 text-xs leading-5 text-slate-600">
                        {requirement.condition[language]}
                      </p>
                    )}
                    <p
                      className={`mt-2 text-xs font-semibold ${fileReceived ? "text-emerald-800" : "text-amber-900"}`}
                    >
                      {fileReceived ? text.fileReceived : text.missing}
                    </p>
                    {document && fileDetails(document)}
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}
      {additional.length > 0 && (
        <section>
          <h4 className="text-sm font-bold">{text.additional}</h4>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            {text.additionalHint}
          </p>
          <ul className="mt-3 list-none space-y-3">
            {additional.map(document => (
              <li
                key={document.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <p className="text-sm font-semibold">
                  {enrollmentRequirements.find(
                    requirement => requirement.id === document.requirementId
                  )?.label[language] ?? text.unnamed}
                </p>
                {fileDetails(document)}
              </li>
            ))}
          </ul>
        </section>
      )}
      {packet.reviewNote && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          <h4 className="text-sm font-bold">{text.previousNote}</h4>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">
            {packet.reviewNote}
          </p>
        </div>
      )}
      {reviewable && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
          <div>
            <label htmlFor={`${id}-note`} className="text-sm font-semibold">
              {text.note}
            </label>
            <textarea
              id={`${id}-note`}
              value={note}
              maxLength={2000}
              rows={4}
              disabled={busy}
              onChange={event => onNoteChange?.(event.currentTarget.value)}
              aria-describedby={`${id}-note-help`}
              className="mt-2 w-full min-w-0 rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            />
            <p
              id={`${id}-note-help`}
              className="mt-2 text-xs leading-5 text-slate-600"
            >
              {text.noteHint} ({note.length}/2000)
            </p>
          </div>
          {packet.status === "submitted" && (
            <>
              <label className="flex min-h-11 items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm leading-6">
                <input
                  type="checkbox"
                  checked={confirmed}
                  disabled={busy || !packet.ready}
                  onChange={event =>
                    onConfirmChange?.(event.currentTarget.checked)
                  }
                  className="mt-1 size-4 shrink-0 accent-emerald-700"
                />
                {text.confirm}
              </label>
              <p className="text-xs leading-5 text-slate-600">
                {text.verifyHint}
              </p>
            </>
          )}
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={!canRequest}
              className={secondaryClass}
              onClick={() => {
                if (canRequest) onReview?.("changes_requested");
              }}
            >
              {busy ? text.working : text.request}
            </Button>
            <Button
              type="button"
              disabled={!canVerify}
              className="min-h-11 h-auto whitespace-normal bg-emerald-800 px-4 py-3 text-white hover:bg-emerald-900"
              onClick={() => {
                if (canVerify) onReview?.("verified");
              }}
            >
              <FileCheck2 aria-hidden="true" />
              {text.verify}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}

export interface EnrollmentReviewPanelProps {
  applicationId: number;
  isSpanish: boolean;
}

export default function EnrollmentReviewPanel({
  applicationId,
  isSpanish,
}: EnrollmentReviewPanelProps) {
  const language = isSpanish ? "es" : "en";
  const text = copy[language];
  const id = useId();
  const utils = trpc.useUtils();
  const staff = trpc.staffAuth.me.useQuery(undefined, {
    retry: false,
    staleTime: 0,
  });
  const owner = trpc.auth.me.useQuery(undefined, {
    retry: false,
    staleTime: 0,
  });
  // staffAuth.me is only a UI hint. staffGet rechecks live activation and role.
  const approved =
    owner.data?.role === "admin" ||
    staff.data?.role === "admin" ||
    staff.data?.role === "admissions";
  const selected = Number.isInteger(applicationId) && applicationId > 0;
  const packetQuery = trpc.enrollment.staffGet.useQuery(
    { applicationId },
    { enabled: approved && selected, retry: false, staleTime: 0 }
  );
  const [note, setNote] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<
    "error" | "success" | null
  >(null);
  const review = trpc.enrollment.staffReview.useMutation({
    onSuccess: (
      packet: EnrollmentPacketSummary,
      variables: {
        applicationId: number;
        status: "changes_requested" | "verified";
        note: string;
      }
    ) => {
      utils.enrollment.staffGet.setData(
        { applicationId: variables.applicationId },
        packet
      );
      void utils.enrollment.staffGet.invalidate({
        applicationId: variables.applicationId,
      });
      if (variables.applicationId === applicationId) {
        setConfirmed(false);
        setReviewMessage("success");
      }
    },
    onError: () => {
      setReviewMessage("error");
      void utils.enrollment.staffGet.invalidate({ applicationId });
    },
  });
  useEffect(() => {
    setNote("");
    setConfirmed(false);
    setReviewMessage(null);
  }, [applicationId]);
  useEffect(() => {
    setNote(packetQuery.data?.reviewNote ?? "");
    setConfirmed(false);
  }, [packetQuery.data?.id, packetQuery.data?.revision]);
  const accessLoading = !approved && (staff.isPending || owner.isPending);
  return (
    <section
      translate="no"
      lang={language}
      aria-labelledby={`${id}-title`}
      className="notranslate mt-6 min-w-0 rounded-2xl border border-emerald-200 bg-[#fffcf5] p-4 text-slate-900 sm:p-5"
    >
      <header className="mb-4">
        <p className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="size-4" aria-hidden="true" />
          {text.privacy}
        </p>
        <h2
          id={`${id}-title`}
          className="mt-2 text-xl font-bold text-slate-950"
        >
          {text.title}
        </h2>
      </header>
      {accessLoading ? (
        <p
          role="status"
          className="flex items-center gap-2 text-sm text-slate-700"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          {text.accessLoading}
        </p>
      ) : !approved ? (
        <div>
          <p
            role={staff.isError || owner.isError ? "alert" : "status"}
            className="text-sm leading-6 text-slate-700"
          >
            {staff.isError || owner.isError ? text.accessError : text.denied}
          </p>
          <Button
            type="button"
            variant="outline"
            className={`${secondaryClass} mt-3`}
            onClick={() => {
              void staff.refetch();
              void owner.refetch();
            }}
          >
            {text.retry}
          </Button>
        </div>
      ) : !selected ? (
        <p className="text-sm leading-6 text-slate-700">{text.denied}</p>
      ) : packetQuery.isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-900">
          <p role="alert" className="text-sm leading-6">
            {text.error}
          </p>
          <Button
            type="button"
            variant="outline"
            className={`${secondaryClass} mt-3`}
            disabled={packetQuery.isFetching}
            onClick={() => void packetQuery.refetch()}
          >
            {text.retry}
          </Button>
        </div>
      ) : packetQuery.isPending ? (
        <p
          role="status"
          className="flex items-center gap-2 text-sm text-slate-700"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          {text.loading}
        </p>
      ) : (
        <>
          {reviewMessage && (
            <p
              role={reviewMessage === "error" ? "alert" : "status"}
              className={`mb-4 rounded-xl border p-3 text-sm leading-6 ${reviewMessage === "error" ? "border-red-200 bg-red-50 text-red-900" : "border-emerald-200 bg-emerald-50 text-emerald-950"}`}
            >
              {reviewMessage === "error" ? text.reviewError : text.reviewed}
            </p>
          )}
          <EnrollmentReviewContent
            packet={packetQuery.data ?? null}
            isSpanish={isSpanish}
            note={note}
            confirmed={confirmed}
            busy={review.isPending || packetQuery.isFetching}
            onNoteChange={value => {
              setNote(value);
              setConfirmed(false);
              setReviewMessage(null);
            }}
            onConfirmChange={setConfirmed}
            onReview={status => {
              const packet = packetQuery.data;
              if (!packet || review.isPending || packetQuery.isFetching) return;
              if (
                status === "verified"
                  ? !enrollmentReviewCanVerify(packet, confirmed, false)
                  : !enrollmentReviewCanRequestChanges(packet, false)
              )
                return;
              setReviewMessage(null);
              review.mutate({ applicationId, status, note: note.trim() });
            }}
          />
        </>
      )}
    </section>
  );
}
