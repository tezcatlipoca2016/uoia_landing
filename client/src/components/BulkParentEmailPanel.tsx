import { useEffect, useMemo, useRef, useState } from "react";
import { Mail, Send, Users, CheckCircle2, AlertCircle, Copy, Search, Clock3, RefreshCw, Paperclip } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { RichTextEditor } from "@/components/RichTextEditor";
import { EmailAttachmentPicker, type EmailAttachment } from "@/components/EmailAttachmentPicker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { buildSafePreviewDocument, fillTemplatePlaceholders } from "@shared/htmlSafety";

type ParsedRecipient = {
  source: "application" | "contact" | "paste";
  applicationId?: number;
  contactId?: number;
  parentName?: string;
  studentName?: string;
  email: string;
};

const REGISTRATION_SUBJECT = "Registro digital 2026–2027 / Digital Registration 2026–2027";

const REGISTRATION_MESSAGE = `
<p>Estimados padres y tutores,</p>
<p>¡Esperamos que este mensaje los encuentre muy bien!</p>
<p>Mientras nos preparamos para el ciclo escolar 2026–2027, estamos actualizando nuestros sistemas con un nuevo software de gestión. Esta mejora busca agilizar los procesos de inscripción, facilitar los trámites y brindar una comunicación más rápida, clara y eficiente entre el colegio y las familias.</p>
<p>Para completar este proceso, les pedimos que actualicen sus datos y completen la inscripción digital de su(s) hijo(s) directamente en nuestro sitio web.</p>
<p><a href="https://universaloneacademy.com/apply">Actualizar datos y completar la inscripción</a></p>
<p>Agradecemos su apoyo y colaboración para seguir fortaleciendo nuestra comunidad educativa.</p>
<p>Atentamente,<br><strong>Dirección Escolar<br>Universal One International Academy / LIOTA</strong></p>
<hr>
<p>Dear Parents and Guardians,</p>
<p>We hope this message finds you well!</p>
<p>As we prepare for the 2026–2027 school year, we are upgrading our systems with new management software. This improvement is designed to streamline registration, simplify administrative tasks, and provide faster, clearer communication between the school and families.</p>
<p>Please update your information and complete your child’s digital registration for the upcoming school year directly on our website.</p>
<p><a href="https://universaloneacademy.com/apply">Update information and complete registration</a></p>
<p>Thank you for your continued support and partnership as we strengthen our school community.</p>
<p>Warm regards,<br><strong>School Administration<br>Universal One International Academy / LIOTA</strong></p>`;

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

/**
 * Parses one contact per line from a spreadsheet paste, including these formats:
 * "Parent Name\tparent@example.com", "Parent Name, parent@example.com", or
 * "Parent Name <parent@example.com>". Rows without an email remain visible as
 * skipped entries rather than being sent.
 */
function parsePastedContacts(value: string): { valid: ParsedRecipient[]; skipped: string[] } {
  const valid: ParsedRecipient[] = [];
  const skipped: string[] = [];

  for (const rawLine of value.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const emails = line.match(EMAIL_PATTERN) ?? [];
    if (emails.length === 0) {
      skipped.push(line);
      continue;
    }

    const tabCells = line.split("\t").map(cell => cell.trim()).filter(Boolean);
    for (const email of emails) {
      const emailCellIndex = tabCells.findIndex(cell => cell.toLowerCase() === email.toLowerCase());
      const parentName = emailCellIndex > 0
        ? tabCells[emailCellIndex - 1]
        : line
          .replace(email, "")
          .replace(/[<>,;\t]/g, " ")
          .replace(/\s+/g, " ")
          .trim();
      const studentName = emailCellIndex > 1 ? tabCells.slice(0, emailCellIndex - 1).join(" ") : undefined;
      valid.push({
        source: "paste",
        parentName: parentName || undefined,
        studentName,
        email: email.toLowerCase(),
      });
    }
  }

  return { valid, skipped };
}

function mergeRecipients(recipients: ParsedRecipient[]): ParsedRecipient[] {
  const byEmail = new Map<string, ParsedRecipient>();
  for (const recipient of recipients) {
    const email = recipient.email.trim().toLowerCase();
    if (!email || byEmail.has(email)) continue;
    byEmail.set(email, { ...recipient, email });
  }
  return Array.from(byEmail.values());
}

function savedRecipientKey(recipient: { source: "application" | "contact"; applicationId?: number; contactId?: number }) {
  return recipient.source === "contact" ? `contact:${recipient.contactId}` : `application:${recipient.applicationId}`;
}

function personalize(content: string, recipient?: ParsedRecipient) {
  if (!recipient) return content;
  return fillTemplatePlaceholders(content, {
    parentName: recipient.parentName || "Parent or Guardian",
    studentName: recipient.studentName || "your student",
    name: recipient.parentName || "Parent or Guardian",
    email: recipient.email,
  }, "html");
}

export default function BulkParentEmailPanel() {
  const utils = trpc.useUtils();
  const [search, setSearch] = useState("");
  const [selectedRecipientKeys, setSelectedRecipientKeys] = useState<string[]>([]);
  const [pastedContacts, setPastedContacts] = useState("");
  const [subject, setSubject] = useState(REGISTRATION_SUBJECT);
  const [body, setBody] = useState(REGISTRATION_MESSAGE);
  const [attachments, setAttachments] = useState<EmailAttachment[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("default");
  const [showConfirm, setShowConfirm] = useState(false);
  const [lastResult, setLastResult] = useState<{ sent: number; failed: number; total: number; failures: Array<{ email: string; error: string }> } | null>(null);
  const [historySearch, setHistorySearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState<"all" | "accepted" | "failed">("all");
  const attemptedEnrollmentTemplateSeed = useRef(false);

  const { data: delivery, isLoading: isCheckingDelivery } = trpc.email.deliveryStatus.useQuery(undefined, { retry: false });
  const { data: candidates, isLoading: isLoadingCandidates } = trpc.email.bulkRecipients.useQuery(undefined, { retry: false });
  const { data: templates } = trpc.emailTemplates.list.all.useQuery(undefined, { retry: false });
  const { data: bulkHistory, isLoading: isLoadingHistory } = trpc.email.bulkHistory.useQuery({ limit: 100 }, { retry: false });

  const importPastedContacts = trpc.email.importParentContacts.useMutation({
    onSuccess: result => {
      toast.success(`${result.stored} parent contact${result.stored === 1 ? " was" : "s were"} saved to the Universal One list.`);
      utils.email.bulkRecipients.invalidate();
    },
    onError: error => toast.error(error.message || "The parent contacts could not be saved."),
  });

  const ensureEnrollmentTemplates = trpc.emailTemplates.ensureEnrollmentTemplates.useMutation({
    onSuccess: result => {
      if (result.created.length > 0) {
        utils.emailTemplates.list.all.invalidate();
        toast.success("English and Spanish enrollment templates are ready to use.");
      }
    },
    onError: () => toast.error("The enrollment templates could not be prepared. You can still write a custom message."),
  });

  useEffect(() => {
    const hasSpanish = templates?.some(template => template.name === "Enrollment 2026–2027 · Español");
    const hasEnglish = templates?.some(template => template.name === "Enrollment 2026–2027 · English");
    if (!templates || attemptedEnrollmentTemplateSeed.current || (hasSpanish && hasEnglish)) return;
    attemptedEnrollmentTemplateSeed.current = true;
    ensureEnrollmentTemplates.mutate();
  }, [ensureEnrollmentTemplates, templates]);

  const parsedPaste = useMemo(() => parsePastedContacts(pastedContacts), [pastedContacts]);
  const candidateByKey = useMemo(() => new Map((candidates ?? []).map(candidate => [savedRecipientKey(candidate), candidate])), [candidates]);

  const selectedRecipients = useMemo<ParsedRecipient[]>(() => selectedRecipientKeys
    .map(recipientKey => candidateByKey.get(recipientKey))
    .filter((candidate): candidate is NonNullable<typeof candidate> => Boolean(candidate))
    .map(candidate => ({
      source: candidate.source,
      applicationId: candidate.applicationId,
      contactId: candidate.contactId,
      parentName: candidate.parentName || undefined,
      studentName: candidate.studentNames.join(", ") || undefined,
      email: candidate.email,
    })), [candidateByKey, selectedRecipientKeys]);

  const recipients = useMemo(() => mergeRecipients([...selectedRecipients, ...parsedPaste.valid]), [selectedRecipients, parsedPaste.valid]);
  const filteredCandidates = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return candidates ?? [];
    return (candidates ?? []).filter(candidate =>
      [candidate.parentName, candidate.email, ...candidate.studentNames].join(" ").toLowerCase().includes(term),
    );
  }, [candidates, search]);
  const filteredHistory = useMemo(() => {
    const term = historySearch.trim().toLowerCase();
    return (bulkHistory ?? []).filter(log => {
      const statusMatches = historyFilter === "all"
        || (historyFilter === "accepted" && log.deliveryState === "accepted_by_email_provider")
        || (historyFilter === "failed" && log.deliveryState === "failed");
      const searchMatches = !term || [log.toName, log.toEmail, log.subject, log.templateName, log.sentBy]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term);
      return statusMatches && searchMatches;
    });
  }, [bulkHistory, historyFilter, historySearch]);

  const sendMutation = trpc.email.bulkSend.useMutation({
    onSuccess: result => {
      setLastResult(result);
      setShowConfirm(false);
      setAttachments([]);
      if (result.failed > 0) {
        toast.warning(`${result.sent} sent; ${result.failed} could not be sent. Review the delivery summary before retrying.`);
      } else {
        toast.success(`${result.sent} parent email${result.sent === 1 ? " was" : "s were"} sent successfully.`);
      }
      utils.email.bulkRecipients.invalidate();
      utils.email.bulkHistory.invalidate();
    },
    onError: error => toast.error(error.message || "Unable to send the parent email."),
  });

  const toggleCandidate = (recipient: { source: "application" | "contact"; applicationId?: number; contactId?: number }) => {
    const key = savedRecipientKey(recipient);
    setSelectedRecipientKeys(current => current.includes(key)
      ? current.filter(currentKey => currentKey !== key)
      : [...current, key]);
  };

  const selectFiltered = () => {
    setSelectedRecipientKeys(current => Array.from(new Set([...current, ...filteredCandidates.map(candidate => savedRecipientKey(candidate))])));
  };

  const clearSelected = () => setSelectedRecipientKeys([]);

  const chooseTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    if (templateId === "default") {
      setSubject(REGISTRATION_SUBJECT);
      setBody(REGISTRATION_MESSAGE);
      return;
    }
    const template = templates?.find(item => String(item.id) === templateId);
    if (!template) return;
    setSubject(template.subject);
    setBody(template.body);
  };

  const openConfirm = () => {
    if (!delivery?.configured) {
      toast.error("Email delivery is not configured. Add the project’s RESEND_API_KEY before sending.");
      return;
    }
    if (!recipients.length) {
      toast.error("Select at least one saved parent or paste at least one contact with an email address.");
      return;
    }
    if (!subject.trim() || !body.trim()) {
      toast.error("A subject and message are required.");
      return;
    }
    setShowConfirm(true);
  };

  const savePastedContacts = () => {
    if (!parsedPaste.valid.length) {
      toast.error("Paste at least one parent contact with an email address before saving.");
      return;
    }
    importPastedContacts.mutate({
      contacts: mergeRecipients(parsedPaste.valid).map(recipient => ({
        parentName: recipient.parentName || "Parent / guardian",
        email: recipient.email,
        studentName: recipient.studentName,
      })),
    });
  };

  const confirmSend = () => {
    if (!recipients.length) {
      setShowConfirm(false);
      toast.error("The recipient list changed. Please review it again before sending.");
      return;
    }
    sendMutation.mutate({
      recipients,
      subject: subject.trim(),
      body,
      templateId: selectedTemplateId !== "default" ? Number(selectedTemplateId) : undefined,
      templateName: selectedTemplateId !== "default" ? templates?.find(item => String(item.id) === selectedTemplateId)?.name : "2026–2027 registration update",
      attachments: attachments.length > 0 ? attachments : undefined,
      confirmRecipientCount: recipients.length,
      confirmSend: true,
    });
  };

  return (
    <div className="px-6 pb-8">
      <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[0.95fr_1.35fr]">
        <section className="space-y-6">
          <Card className="border-teal-400/30 bg-gradient-to-br from-teal-950 to-slate-900 text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl text-white">
                <Users className="h-5 w-5 text-teal-300" /> Parent recipients
              </CardTitle>
              <CardDescription className="text-white/60">
                Select saved family contacts or paste one parent contact per line. Addresses are deduplicated and every parent receives an individual email.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <div className="flex items-center gap-2 text-sm">
                  {isCheckingDelivery ? <span className="h-2.5 w-2.5 rounded-full bg-amber-300 animate-pulse" /> : delivery?.configured ? <CheckCircle2 className="h-4 w-4 text-emerald-300" /> : <AlertCircle className="h-4 w-4 text-amber-300" />}
                  <span className={delivery?.configured ? "text-emerald-100" : "text-amber-100"}>
                    {isCheckingDelivery ? "Checking email delivery…" : delivery?.configured ? "Email delivery is ready" : "Email delivery needs setup"}
                  </span>
                </div>
                <Badge className="border border-white/15 bg-white/10 text-white/70">Staff only</Badge>
              </div>

              {!isCheckingDelivery && !delivery?.configured && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm leading-relaxed text-amber-100">
                  The composer and recipient list are ready, but sending is disabled until the project’s <code className="rounded bg-black/20 px-1">RESEND_API_KEY</code> is configured. No draft or recipient is sent automatically.
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-sm text-white/80">Paste parent contacts</Label>
                <textarea
                  value={pastedContacts}
                  onChange={event => setPastedContacts(event.target.value)}
                  rows={7}
                  placeholder={"Parent name\tparent@example.com\nAnother Parent, another@example.com\nParent Name <parent@example.com>"}
                  className="w-full resize-y rounded-xl border border-white/15 bg-black/15 p-3 font-mono text-xs text-white placeholder:text-white/30 focus:border-teal-300 focus:outline-none"
                />
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge className="border border-teal-400/30 bg-teal-400/10 text-teal-100">{parsedPaste.valid.length} valid pasted contact{parsedPaste.valid.length === 1 ? "" : "s"}</Badge>
                  {parsedPaste.skipped.length > 0 && <Badge className="border border-amber-400/30 bg-amber-400/10 text-amber-100">{parsedPaste.skipped.length} row{parsedPaste.skipped.length === 1 ? "" : "s"} without an email skipped</Badge>}
                </div>
                <Button type="button" size="sm" variant="outline" onClick={savePastedContacts} disabled={!parsedPaste.valid.length || importPastedContacts.isPending} className="border-teal-300/40 bg-teal-300/10 text-teal-100 hover:bg-teal-300/20 hover:text-white">
                  {importPastedContacts.isPending ? "Saving contacts…" : "Save valid contacts to Universal One list"}
                </Button>
              </div>

              <div className="border-t border-white/10 pt-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <Label className="text-sm text-white/80">Select from saved family contacts</Label>
                  <div className="flex gap-2">
                    <Button size="sm" type="button" variant="outline" onClick={selectFiltered} disabled={!filteredCandidates.length} className="border-white/20 bg-transparent text-xs text-white/80 hover:bg-white/10 hover:text-white">
                      Select visible
                    </Button>
                    <Button size="sm" type="button" variant="outline" onClick={clearSelected} disabled={!selectedRecipientKeys.length} className="border-white/20 bg-transparent text-xs text-white/60 hover:bg-white/10 hover:text-white">
                      Clear
                    </Button>
                  </div>
                </div>
                <div className="relative mb-3">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                  <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search parent, email, or student" className="border-white/15 bg-black/15 pl-9 text-white placeholder:text-white/35" />
                </div>
                <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                  {isLoadingCandidates && <div className="py-6 text-center text-sm text-white/45">Loading saved parent contacts…</div>}
                  {!isLoadingCandidates && !filteredCandidates.length && <div className="py-6 text-center text-sm text-white/45">No saved parent contacts match this search.</div>}
                  {filteredCandidates.map(candidate => {
                    const selected = selectedRecipientKeys.includes(savedRecipientKey(candidate));
                    return (
                      <button
                        type="button"
                        key={savedRecipientKey(candidate)}
                        onClick={() => toggleCandidate(candidate)}
                        className={`w-full rounded-xl border p-3 text-left transition-colors ${selected ? "border-teal-300/60 bg-teal-400/15" : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"}`}
                      >
                        <div className="flex items-start gap-3">
                          <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${selected ? "border-teal-300 bg-teal-400 text-slate-900" : "border-white/30 text-transparent"}`}>✓</span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold text-white">{candidate.parentName || "Parent / guardian"}</div>
                            <div className="truncate text-xs text-teal-200">{candidate.email}</div>
                            {candidate.studentNames.length > 0 && <div className="mt-1 truncate text-xs text-white/45">Student{candidate.studentNames.length === 1 ? "" : "s"}: {candidate.studentNames.join(", ")}</div>}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-6">
          <Card className="border-white/10 bg-slate-800 text-white">
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2 text-xl text-white"><Mail className="h-5 w-5 text-teal-300" /> Compose parent email</CardTitle>
                  <CardDescription className="mt-1 text-white/60">Use the prefilled bilingual registration update or select an approved staff template. Placeholders: <code>{"{parentName}"}</code>, <code>{"{studentName}"}</code>, <code>{"{email}"}</code>.</CardDescription>
                </div>
                <Badge className="border border-teal-300/30 bg-teal-300/10 text-teal-100">{recipients.length} unique recipient{recipients.length === 1 ? "" : "s"}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="mb-1.5 block text-sm text-white/75">Starting message</Label>
                <Select value={selectedTemplateId} onValueChange={chooseTemplate}>
                  <SelectTrigger className="border-white/15 bg-white/5 text-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">2026–2027 bilingual registration update</SelectItem>
                    {templates?.map(template => <SelectItem key={template.id} value={String(template.id)}>{template.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block text-sm text-white/75">Subject</Label>
                <Input value={subject} onChange={event => setSubject(event.target.value)} className="border-white/15 bg-white/5 text-white" />
              </div>
              <div>
                <Label className="mb-1.5 block text-sm text-white/75">Message</Label>
                <RichTextEditor value={body} onChange={setBody} minHeight="300px" placeholder="Write the message parents should receive…" />
              </div>
              <EmailAttachmentPicker
                attachments={attachments}
                onChange={setAttachments}
                disabled={sendMutation.isPending}
              />
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-white"><Copy className="h-4 w-4 text-teal-300" /> Delivery safeguards</div>
                <ul className="space-y-1 text-sm leading-relaxed text-white/60">
                  <li>Each parent receives a separate email; other families’ addresses are never placed in To, CC, or BCC.</li>
                  <li>Duplicate email addresses are sent only once in this action.</li>
                  <li>A staff-only delivery record is saved for each attempted email, including failures.</li>
                  {attachments.length > 0 && <li>{attachments.length} selected attachment{attachments.length === 1 ? "" : "s"} will be included in each individual parent email.</li>}
                </ul>
              </div>
              {lastResult && (
                <div className={`rounded-xl border p-3 text-sm ${lastResult.failed ? "border-amber-400/30 bg-amber-400/10 text-amber-100" : "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"}`}>
                  <div>Delivery summary: {lastResult.sent} sent, {lastResult.failed} failed, {lastResult.total} total recipient{lastResult.total === 1 ? "" : "s"}.</div>
                  {lastResult.failures.length > 0 && <div className="mt-2 text-xs leading-relaxed">Not sent: {lastResult.failures.slice(0, 4).map(failure => failure.email).join(", ")}{lastResult.failures.length > 4 ? ` and ${lastResult.failures.length - 4} more` : ""}. These attempts are logged; correct the address or delivery setup before retrying.</div>}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div className="text-xs text-white/45">No email is sent until the final review is confirmed.</div>
                <Button type="button" onClick={openConfirm} disabled={isCheckingDelivery || !delivery?.configured || !recipients.length || !subject.trim() || !body.trim()} className="gap-2 bg-teal-500 text-white hover:bg-teal-400">
                  <Send className="h-4 w-4" /> Review and send to {recipients.length || "…"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {recipients.length > 0 && (
            <Card className="border-white/10 bg-white/[0.03] text-white">
              <CardHeader className="pb-3"><CardTitle className="text-base text-white">Final recipient preview</CardTitle><CardDescription className="text-white/50">The server rechecks selected application contacts and deduplicates addresses again before delivery.</CardDescription></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {recipients.slice(0, 18).map(recipient => <Badge key={recipient.email} className="max-w-full border border-white/15 bg-white/5 text-white/75"><span className="truncate">{recipient.parentName ? `${recipient.parentName} · ` : ""}{recipient.email}</span></Badge>)}
                  {recipients.length > 18 && <Badge className="border border-white/15 bg-white/5 text-white/60">+{recipients.length - 18} more</Badge>}
                </div>
              </CardContent>
            </Card>
          )}
        </section>

        <section className="xl:col-span-2">
          <Card className="border-white/10 bg-slate-800 text-white">
            <CardHeader className="pb-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2 text-xl text-white"><Clock3 className="h-5 w-5 text-teal-300" /> Bulk delivery history</CardTitle>
                  <CardDescription className="mt-1 max-w-3xl text-white/60">Each row is a private parent-email attempt. <strong className="font-medium text-white/80">Accepted by email provider</strong> means the provider accepted the message for delivery; it does not confirm an inbox placement, open, or read.</CardDescription>
                </div>
                <Badge className="border border-white/15 bg-white/5 text-white/70">Latest 100 attempts</Badge>
              </div>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                  <Input value={historySearch} onChange={event => setHistorySearch(event.target.value)} placeholder="Search parent, email, subject, template, or staff member" className="border-white/15 bg-white/5 pl-9 text-white placeholder:text-white/35" />
                </div>
                <div className="flex shrink-0 gap-2">
                  {(["all", "accepted", "failed"] as const).map(filter => (
                    <Button key={filter} type="button" size="sm" variant="outline" onClick={() => setHistoryFilter(filter)} className={`border-white/20 bg-transparent capitalize ${historyFilter === filter ? "border-teal-300 bg-teal-400/15 text-teal-100" : "text-white/60 hover:bg-white/10 hover:text-white"}`}>
                      {filter === "all" ? "All" : filter === "accepted" ? "Accepted" : "Failed"}
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingHistory ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-white/45"><RefreshCw className="h-4 w-4 animate-spin" /> Loading delivery history…</div>
              ) : filteredHistory.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 py-10 text-center text-sm text-white/45">No bulk parent-email deliveries match this view yet. When email delivery is configured and a batch is sent, each attempted message will appear here.</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-white/10">
                  <table className="w-full min-w-[820px] text-left text-sm">
                    <thead className="bg-white/5 text-xs uppercase tracking-wider text-white/40">
                      <tr>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Parent</th>
                        <th className="px-4 py-3 font-medium">Message</th>
                        <th className="px-4 py-3 font-medium">Sent by</th>
                        <th className="px-4 py-3 font-medium">Attempted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {filteredHistory.map(log => (
                        <tr key={log.id} className="bg-slate-900/25 align-top">
                          <td className="px-4 py-3">
                            {log.deliveryState === "accepted_by_email_provider" ? (
                              <Badge className="border border-emerald-400/30 bg-emerald-400/10 text-emerald-200"><CheckCircle2 className="mr-1 h-3 w-3" /> Accepted</Badge>
                            ) : (
                              <Badge className="border border-amber-400/30 bg-amber-400/10 text-amber-100"><AlertCircle className="mr-1 h-3 w-3" /> Failed</Badge>
                            )}
                            {log.errorMessage && <div className="mt-1 max-w-[220px] text-xs leading-relaxed text-amber-200/70">{log.errorMessage}</div>}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-white">{log.toName || "Parent / guardian"}</div>
                            <div className="mt-0.5 text-xs text-teal-200">{log.toEmail}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="max-w-[280px] truncate font-medium text-white/85" title={log.subject}>{log.subject}</div>
                            <div className="mt-0.5 max-w-[280px] truncate text-xs text-white/45" title={log.templateName || "Bulk parent email"}>{log.templateName?.replace(/^Bulk parent: /, "") || "Bulk parent email"}</div>
                            {log.attachments && <div className="mt-1 flex items-center gap-1 text-xs text-white/45"><Paperclip className="h-3 w-3" /> Attachment metadata recorded</div>}
                          </td>
                          <td className="px-4 py-3 text-white/65">{log.sentBy}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-xs text-white/55">{new Date(log.sentAt).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent className="admin-light-dialog max-h-[90vh] max-w-2xl overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-xl"><Send className="h-5 w-5 text-teal-300" /> Final email review</AlertDialogTitle>
            <AlertDialogDescription className="text-white/60">This will send <strong className="text-white">{recipients.length} individual email{recipients.length === 1 ? "" : "s"}</strong>. Each recipient will receive only their own address; emails cannot be unsent after delivery.</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 rounded-xl border border-white/10 bg-white/5 p-4">
            <div><div className="text-xs uppercase tracking-wider text-white/40">Subject</div><div className="mt-1 font-medium text-white">{subject}</div></div>
            <div><div className="text-xs uppercase tracking-wider text-white/40">Recipients</div><div className="mt-1 text-sm text-white/75">{recipients.slice(0, 6).map(recipient => recipient.email).join(", ")}{recipients.length > 6 ? ` and ${recipients.length - 6} more` : ""}</div></div>
            {attachments.length > 0 && <div><div className="text-xs uppercase tracking-wider text-white/40">Attachments</div><div className="mt-1 text-sm text-white/75">{attachments.map(attachment => attachment.fileName).join(", ")}</div></div>}
            <div><div className="mb-2 text-xs uppercase tracking-wider text-white/40">Message preview</div><iframe title="Parent email preview" className="h-80 w-full rounded-lg border-0 bg-white" sandbox="" referrerPolicy="no-referrer" srcDoc={buildSafePreviewDocument(personalize(body, recipients[0]), subject)} /><p className="mt-1 text-xs text-white/45">Remote images are hidden in previews for privacy; safe images remain in the outgoing email.</p></div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={sendMutation.isPending} className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmSend} disabled={sendMutation.isPending || !recipients.length} className="bg-teal-500 text-white hover:bg-teal-400">
              {sendMutation.isPending ? "Sending…" : `Send ${recipients.length} email${recipients.length === 1 ? "" : "s"}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
