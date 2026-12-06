import { useMemo, useState } from "react";
import {
  Inbox,
  Mail,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  Send,
  ShieldCheck,
  AlertCircle,
  Clock3,
  ExternalLink,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

type Mailbox = "all" | "admissions" | "contact";
type Review = {
  emailId: string;
  requestId: string;
  body: string;
  confirmRecipient: string;
};

export default function SchoolInboxPanel({
  onCompose,
  onOpenApplicant,
}: {
  onCompose: () => void;
  onOpenApplicant: (applicationId: number) => void;
}) {
  const { language } = useLanguage();
  const es = language === "es";
  const copy = (en: string, spanish: string) => (es ? spanish : en);
  const utils = trpc.useUtils();
  const [mailbox, setMailbox] = useState<Mailbox>("all");
  const [cursors, setCursors] = useState<Array<string | undefined>>([
    undefined,
  ]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [uncertain, setUncertain] = useState(false);
  const [uncertainRequest, setUncertainRequest] = useState<Review | null>(null);
  const [attachmentLink, setAttachmentLink] = useState<{
    url: string;
    filename: string;
  } | null>(null);
  const cursor = cursors[cursors.length - 1];
  const list = trpc.schoolEmail.list.useQuery(
    { cursor, mailbox },
    { retry: false, staleTime: 15_000, refetchOnWindowFocus: true }
  );
  const detail = trpc.schoolEmail.get.useQuery(
    { id: selectedId! },
    { enabled: !!selectedId, retry: false, staleTime: 15_000 }
  );
  const items = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (list.data?.items ?? []).filter(
      item =>
        !term ||
        `${item.from} ${item.subject} ${item.mailbox}`
          .toLowerCase()
          .includes(term)
    );
  }, [list.data?.items, search]);
  const formatDate = (ms: number) =>
    new Date(ms).toLocaleString(es ? "es-MX" : "en-US");
  const reply = trpc.schoolEmail.reply.useMutation({
    onSuccess: result => {
      if (selectedId) void utils.schoolEmail.get.invalidate({ id: selectedId });
      if (result.state === "accepted") {
        toast.success(
          copy(
            "Reply accepted by the email provider.",
            "El proveedor de correo aceptó la respuesta."
          )
        );
        setBody("");
        setReview(null);
        setUncertain(false);
        setUncertainRequest(null);
        void utils.email.bulkHistory.invalidate();
      } else if (result.state === "pending") {
        setUncertain(true);
        setUncertainRequest(review);
        toast.warning(
          copy(
            "Send status is uncertain. Retry this same request safely; do not start a duplicate reply.",
            "El estado del envío no está confirmado. Reintenta esta misma solicitud; no crees una respuesta duplicada."
          )
        );
      } else {
        toast.error(
          result.error ||
            copy(
              "The provider rejected this reply. Your draft is preserved.",
              "El proveedor rechazó la respuesta. Tu borrador se conserva."
            )
        );
        setReview(null);
        setUncertain(false);
        setUncertainRequest(null);
      }
    },
    onError: error => {
      setUncertain(true);
      setUncertainRequest(review);
      if (selectedId) void utils.schoolEmail.get.invalidate({ id: selectedId });
      toast.error(
        error.message ||
          copy(
            "Unable to confirm sending. Keep this request for a safe retry.",
            "No se pudo confirmar el envío. Conserva esta solicitud para reintentar de forma segura."
          )
      );
    },
  });
  const attachment = trpc.schoolEmail.attachment.useMutation({
    onSuccess: link =>
      setAttachmentLink({ url: link.url, filename: link.filename }),
    onError: error => toast.error(error.message),
  });
  const openMessage = (id: string) => {
    if (
      body.trim() &&
      !window.confirm(
        copy(
          "Discard the unsent draft and open another message?",
          "¿Descartar el borrador sin enviar y abrir otro mensaje?"
        )
      )
    )
      return;
    setSelectedId(id);
    setBody("");
    setReview(null);
    setUncertain(false);
    setAttachmentLink(null);
    setUncertainRequest(null);
  };
  const changeMailbox = (value: Mailbox) => {
    setMailbox(value);
    setCursors([undefined]);
    setSearch("");
  };
  const refresh = () => {
    void list.refetch();
    if (selectedId) void detail.refetch();
  };
  const current = detail.data;
  const pendingReply = current?.replies.find(item => item.state === "pending");
  const unresolvedReply: Review | null =
    pendingReply && current
      ? {
          emailId: current.id,
          requestId: pendingReply.requestId,
          body: pendingReply.body,
          confirmRecipient: pendingReply.recipient,
        }
      : uncertainRequest;

  return (
    <section
      className="school-inbox px-3 pb-6 sm:px-6"
      aria-labelledby="school-inbox-title"
    >
      <Card className="overflow-hidden border-slate-200 bg-white text-slate-900 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 bg-gradient-to-r from-emerald-50 to-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
              <Inbox className="h-6 w-6" />
            </div>
            <div>
              <h2
                id="school-inbox-title"
                className="text-xl font-bold tracking-tight"
              >
                {copy("School Inbox", "Bandeja del colegio")}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {copy(
                  "Incoming admissions and school contact email, shared privately with your authorized team.",
                  "Correos de Admisiones y Contacto, compartidos de forma privada con el equipo autorizado."
                )}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button
              variant="outline"
              className="gap-2 bg-white"
              onClick={refresh}
              disabled={list.isFetching || detail.isFetching}
            >
              <RefreshCw
                className={`h-4 w-4 ${list.isFetching ? "animate-spin" : ""}`}
              />
              {copy("Refresh inbox", "Actualizar")}
            </Button>
            <Button
              onClick={onCompose}
              className="gap-2 bg-teal-600 text-white hover:bg-teal-700"
            >
              <Mail className="h-4 w-4" />
              {copy("Email a parent", "Escribir a una familia")}
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-slate-200 px-5 py-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-medium text-teal-700">
            <ShieldCheck className="h-4 w-4" />
            {copy(
              "Admin & Admissions only",
              "Solo Administración y Admisiones"
            )}
          </span>
          <span className="break-all">admissions@universaloneacademy.com</span>
          <span className="break-all">Contact@universaloneacademy.com</span>
          {list.data && (
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-3.5 w-3.5" />
              {copy("Last checked", "Última consulta")}:{" "}
              {formatDate(list.data.checkedAtMs)}
            </span>
          )}
        </div>
        <CardContent className="p-0">
          <div className="grid min-h-[520px] lg:grid-cols-[340px_minmax(0,1fr)]">
            <aside
              className="min-w-0 border-b border-slate-200 bg-slate-50/60 lg:border-b-0 lg:border-r"
              aria-label={copy("Incoming messages", "Mensajes recibidos")}
            >
              <div className="space-y-3 border-b border-slate-200 p-4">
                <Label htmlFor="school-mailbox">
                  {copy("Mailbox", "Buzón")}
                </Label>
                <Select
                  value={mailbox}
                  onValueChange={value => changeMailbox(value as Mailbox)}
                >
                  <SelectTrigger id="school-mailbox" className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      {copy(
                        "All school messages",
                        "Todos los correos del colegio"
                      )}
                    </SelectItem>
                    <SelectItem value="admissions">
                      Admisiones / Admissions
                    </SelectItem>
                    <SelectItem value="contact">Contacto / Contact</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    aria-label={copy(
                      "Search this page of messages",
                      "Buscar en esta página de mensajes"
                    )}
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder={copy(
                      "Search this page…",
                      "Buscar en esta página…"
                    )}
                    className="bg-white pl-9"
                  />
                </div>
              </div>
              {list.isLoading ? (
                <p className="p-5 text-sm text-slate-600" role="status">
                  {copy(
                    "Loading school email…",
                    "Cargando correos del colegio…"
                  )}
                </p>
              ) : list.error ? (
                <div className="p-5 text-sm text-red-700" role="alert">
                  <AlertCircle className="mb-2 h-5 w-5" />
                  {list.error.message}
                  <Button
                    onClick={() => void list.refetch()}
                    variant="outline"
                    className="mt-3 block bg-white"
                  >
                    {copy("Try again", "Reintentar")}
                  </Button>
                </div>
              ) : items.length === 0 ? (
                <div className="p-6 text-center">
                  <Inbox className="mx-auto mb-3 h-9 w-9 text-slate-400" />
                  <h3 className="font-semibold">
                    {copy(
                      search
                        ? "No matching messages on this page"
                        : "No school messages on this page",
                      search
                        ? "Sin coincidencias en esta página"
                        : "Sin correos del colegio en esta página"
                    )}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {copy(
                      "New emails appear here when received by the school’s email service. Use Refresh to check again, or Next page for older messages.",
                      "Los correos nuevos aparecen aquí cuando el servicio del colegio los recibe. Actualiza para consultar de nuevo o abre la siguiente página para ver mensajes anteriores."
                    )}
                  </p>
                </div>
              ) : (
                <div className="max-h-[620px] overflow-y-auto">
                  {items.map(item => (
                    <button
                      key={item.id}
                      onClick={() => openMessage(item.id)}
                      aria-pressed={item.id === selectedId}
                      className={`block w-full border-b border-slate-200 p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-teal-600 ${item.id === selectedId ? "bg-emerald-50" : "bg-white hover:bg-slate-50"}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-teal-700">
                          {item.mailbox.split("@")[0]}
                        </span>
                        {item.attachmentCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <Paperclip className="h-3 w-3" />
                            {item.attachmentCount}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                        {item.subject || copy("(No subject)", "(Sin asunto)")}
                      </p>
                      <p className="mt-1 truncate text-sm text-slate-600">
                        {item.from}
                      </p>
                      <time className="mt-2 block text-xs text-slate-500">
                        {formatDate(item.createdAtMs)}
                      </time>
                    </button>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between gap-2 p-4">
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-white"
                  disabled={cursors.length === 1 || list.isFetching}
                  onClick={() => setCursors(previous => previous.slice(0, -1))}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  {copy("Previous", "Anterior")}
                </Button>
                <span className="text-xs text-slate-500">
                  {copy("Page", "Página")} {cursors.length}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-white"
                  disabled={!list.data?.nextCursor || list.isFetching}
                  onClick={() => {
                    if (list.data?.nextCursor)
                      setCursors(previous => [
                        ...previous,
                        list.data!.nextCursor!,
                      ]);
                  }}
                >
                  {copy("Next", "Siguiente")}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </aside>
            <div className="min-w-0 p-5 sm:p-6" aria-live="polite">
              {!selectedId ? (
                <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
                  <Mail className="mb-4 h-10 w-10 text-teal-600" />
                  <h3 className="text-lg font-semibold">
                    {copy(
                      "Your school conversations, in one place",
                      "Las conversaciones del colegio, en un solo lugar"
                    )}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                    {copy(
                      "Choose a message to read it, see associated applicants, download attachments, or reply from the school address.",
                      "Elige un mensaje para leerlo, ver solicitudes relacionadas, descargar archivos o responder desde el correo del colegio."
                    )}
                  </p>
                </div>
              ) : detail.isLoading ? (
                <p role="status" className="text-sm text-slate-600">
                  {copy("Opening message…", "Abriendo mensaje…")}
                </p>
              ) : detail.error ? (
                <p role="alert" className="text-sm text-red-700">
                  {detail.error.message}
                </p>
              ) : (
                current && (
                  <>
                    <h3 className="break-words text-xl font-bold text-slate-900">
                      {current.subject || copy("(No subject)", "(Sin asunto)")}
                    </h3>
                    <dl className="mt-4 space-y-2 text-sm">
                      <div className="flex flex-wrap gap-x-2">
                        <dt className="font-semibold">
                          {copy("From:", "De:")}
                        </dt>
                        <dd className="break-all text-slate-600">
                          {current.from}
                        </dd>
                      </div>
                      <div className="flex flex-wrap gap-x-2">
                        <dt className="font-semibold">
                          {copy("School mailbox:", "Buzón del colegio:")}
                        </dt>
                        <dd className="break-all text-slate-600">
                          {current.mailbox}
                        </dd>
                      </div>
                      <div className="flex flex-wrap gap-x-2">
                        <dt className="font-semibold">
                          {copy("Received:", "Recibido:")}
                        </dt>
                        <dd className="text-slate-600">
                          {formatDate(current.createdAtMs)}
                        </dd>
                      </div>
                    </dl>
                    {current.matches.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-600">
                          {copy(
                            "Associated applicant:",
                            "Solicitud relacionada:"
                          )}
                        </span>
                        {current.matches.map(match => (
                          <Button
                            key={match.applicationId}
                            size="sm"
                            variant="outline"
                            className="h-auto whitespace-normal bg-white text-left text-xs"
                            onClick={() => onOpenApplicant(match.applicationId)}
                          >
                            {match.studentName} · #{match.leadId}
                            <ExternalLink className="ml-1 h-3 w-3 shrink-0" />
                          </Button>
                        ))}
                      </div>
                    )}
                    <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                      {copy(
                        "Check the sender’s address before replying. Incoming content is shown as plain text; external images and tracking are not loaded.",
                        "Revisa la dirección del remitente antes de responder. El contenido se muestra como texto; no se cargan imágenes externas ni rastreadores."
                      )}
                    </p>
                    <div className="mt-5 max-h-[520px] overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-800 [overflow-wrap:anywhere]">
                      {current.text ||
                        copy(
                          "This message has no readable text body. Check its attachments below.",
                          "Este mensaje no contiene texto legible. Revisa los archivos adjuntos."
                        )}
                    </div>
                    {current.attachments.length > 0 && (
                      <div className="mt-5">
                        <h4 className="text-sm font-semibold">
                          {copy("Attachments", "Archivos adjuntos")}
                        </h4>
                        <p className="mt-1 text-xs text-slate-500">
                          {copy(
                            "Only download files you trust. Download links are temporary.",
                            "Descarga solo archivos de confianza. Los enlaces son temporales."
                          )}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {current.attachments.map(file => (
                            <Button
                              key={file.id}
                              variant="outline"
                              size="sm"
                              className="h-auto max-w-full whitespace-normal bg-white text-left"
                              disabled={attachment.isPending}
                              onClick={() => {
                                setAttachmentLink(null);
                                attachment.mutate({
                                  emailId: current.id,
                                  id: file.id,
                                });
                              }}
                            >
                              <Paperclip className="mr-2 h-4 w-4 shrink-0" />
                              <span className="break-all">
                                {file.filename} · {Math.ceil(file.size / 1024)}{" "}
                                KB
                              </span>
                            </Button>
                          ))}
                        </div>
                        {attachmentLink && (
                          <a
                            href={attachmentLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            referrerPolicy="no-referrer"
                            className="mt-3 inline-flex max-w-full items-center gap-2 break-all text-sm font-semibold text-teal-700 underline"
                          >
                            <ExternalLink className="h-4 w-4 shrink-0" />
                            {copy(
                              "Open temporary download:",
                              "Abrir descarga temporal:"
                            )}{" "}
                            {attachmentLink.filename}
                          </a>
                        )}
                      </div>
                    )}
                    <div className="mt-7 border-t border-slate-200 pt-5">
                      <h4 className="font-semibold">
                        {copy(
                          "Reply from the school",
                          "Responder desde el colegio"
                        )}
                      </h4>
                      <p className="mt-2 break-all text-xs text-slate-600">
                        {copy("From", "De")}: {current.mailbox}
                        <br />
                        {copy("Reply to", "Responder a")}:{" "}
                        {current.replyTo ||
                          copy(
                            "No valid reply address",
                            "Sin dirección válida para responder"
                          )}
                      </p>
                      {unresolvedReply && (
                        <div className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                          <p>
                            {copy(
                              "An earlier reply has an unconfirmed send status. Resolve it before composing another reply.",
                              "Una respuesta anterior tiene un estado de envío sin confirmar. Resuélvela antes de escribir otra respuesta."
                            )}
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-2 bg-white"
                            onClick={() => {
                              setReview({
                                emailId: current.id,
                                requestId: unresolvedReply.requestId,
                                body: unresolvedReply.body,
                                confirmRecipient:
                                  unresolvedReply.confirmRecipient,
                              });
                              setUncertain(true);
                            }}
                          >
                            {copy(
                              "Review and retry the same request",
                              "Revisar y reintentar la misma solicitud"
                            )}
                          </Button>
                        </div>
                      )}
                      <Label
                        htmlFor="school-email-reply"
                        className="mt-4 block text-sm"
                      >
                        {copy("Your message", "Tu mensaje")}
                      </Label>
                      <Textarea
                        id="school-email-reply"
                        value={body}
                        onChange={event => setBody(event.target.value)}
                        maxLength={20_000}
                        rows={7}
                        disabled={
                          !!unresolvedReply ||
                          !!review ||
                          reply.isPending ||
                          !current.replyTo
                        }
                        placeholder={copy(
                          "Write your reply here…",
                          "Escribe tu respuesta aquí…"
                        )}
                        className="mt-2 bg-white text-slate-900"
                      />
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-slate-500">
                          {copy(
                            "Replies are logged. Provider acceptance is not proof of delivery or reading.",
                            "Las respuestas quedan registradas. La aceptación del proveedor no confirma la entrega ni la lectura."
                          )}
                        </span>
                        <Button
                          className="gap-2 bg-teal-600 text-white hover:bg-teal-700"
                          disabled={
                            !body.trim() ||
                            !current.replyTo ||
                            !!unresolvedReply ||
                            reply.isPending
                          }
                          onClick={() => {
                            if (current.replyTo) {
                              setReview({
                                emailId: current.id,
                                requestId: crypto.randomUUID(),
                                body: body.trim(),
                                confirmRecipient: current.replyTo,
                              });
                              setUncertain(false);
                            }
                          }}
                        >
                          <Send className="h-4 w-4" />
                          {copy("Review reply", "Revisar respuesta")}
                        </Button>
                      </div>
                    </div>
                    {current.replies.length > 0 && (
                      <div className="mt-7 border-t border-slate-200 pt-5">
                        <h4 className="font-semibold">
                          {copy("Reply history", "Historial de respuestas")}
                        </h4>
                        <div className="mt-3 space-y-3">
                          {current.replies.map(item => (
                            <div
                              key={item.requestId}
                              className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <Badge
                                  className={
                                    item.state === "accepted"
                                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                      : item.state === "failed"
                                        ? "border-red-200 bg-red-50 text-red-700"
                                        : "border-amber-200 bg-amber-50 text-amber-800"
                                  }
                                >
                                  {item.state === "accepted"
                                    ? copy(
                                        "Accepted by provider",
                                        "Aceptada por el proveedor"
                                      )
                                    : item.state === "failed"
                                      ? copy("Failed", "Fallida")
                                      : copy(
                                          "Status unconfirmed",
                                          "Estado sin confirmar"
                                        )}
                                </Badge>
                                <time className="text-xs text-slate-500">
                                  {formatDate(item.createdAtMs)}
                                </time>
                              </div>
                              <p className="mt-2 break-all text-xs text-slate-600">
                                {item.recipient} · {item.actor}
                              </p>
                              <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-700">
                                {item.body}
                              </p>
                              {item.error && (
                                <p className="mt-2 text-xs text-red-700">
                                  {item.error}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      <p className="mt-3 px-1 text-xs leading-relaxed text-slate-500">
        {copy(
          "Incoming messages are read directly from Resend when you open or refresh this inbox. Availability follows the provider’s retention policy. Existing parent templates and bulk sent history remain in Parent email. Gmail forwarding is separate and is not enabled by this inbox.",
          "Los mensajes se consultan directamente en Resend al abrir o actualizar esta bandeja. Su disponibilidad depende de la política de conservación del proveedor. Las plantillas y el historial de envíos masivos siguen en Correo a familias. El reenvío a Gmail es independiente y no se activa con esta bandeja."
        )}
      </p>
      <Dialog
        open={!!review}
        onOpenChange={open => {
          if (!open && !reply.isPending) {
            setReview(null);
            setUncertain(false);
          }
        }}
      >
        <DialogContent className="admin-light-dialog max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {copy(
                "Review school email reply",
                "Revisar respuesta del colegio"
              )}
            </DialogTitle>
            <DialogDescription>
              {copy(
                "This sends one reply to the address below. No reply-all, CC or BCC recipients are added.",
                "Se enviará una respuesta a la dirección indicada. No se agregan destinatarios en copia ni se responde a todos."
              )}
            </DialogDescription>
          </DialogHeader>
          {review && (
            <div className="space-y-3 text-sm">
              <p className="break-all">
                <strong>{copy("To:", "Para:")}</strong>{" "}
                {review.confirmRecipient}
              </p>
              <p className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-slate-50 p-4">
                {review.body}
              </p>
              {uncertain && (
                <p
                  role="alert"
                  className="rounded-lg bg-amber-50 p-3 text-amber-800"
                >
                  {copy(
                    "Keep this exact request to retry safely. Its send status is not yet confirmed. Do not compose a duplicate until its history is resolved.",
                    "Reintenta esta misma solicitud para evitar duplicados. El estado del envío aún no está confirmado. No redactes otra respuesta hasta resolverlo en el historial."
                  )}
                </p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              disabled={reply.isPending}
              onClick={() => setReview(null)}
            >
              {copy(
                uncertain ? "Close — keep history" : "Back to draft",
                uncertain
                  ? "Cerrar — conservar historial"
                  : "Volver al borrador"
              )}
            </Button>
            <Button
              className="gap-2 bg-teal-600 text-white hover:bg-teal-700"
              disabled={reply.isPending || !review}
              onClick={() => {
                if (review) reply.mutate(review);
              }}
            >
              <Send className="h-4 w-4" />
              {reply.isPending
                ? copy("Sending…", "Enviando…")
                : copy(
                    uncertain ? "Retry same request" : "Send reply",
                    uncertain
                      ? "Reintentar misma solicitud"
                      : "Enviar respuesta"
                  )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
