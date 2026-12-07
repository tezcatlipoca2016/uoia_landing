import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Search, Award, CheckCircle, Clock, ArrowRight, Globe, Trophy, ExternalLink, BookOpen, FileText, LockKeyhole, LogOut } from "lucide-react";

// Localize presentation only; these keys remain the admissions API status values.
const STATUS_STEPS = [
  { key: "prospective", label: "Inquiry Received", labelEs: "Solicitud recibida", icon: "📬", desc: "Your application has been received by our admissions team.", descEs: "Nuestro equipo de admisiones ha recibido tu solicitud." },
  { key: "under_review", label: "Under Review", labelEs: "En revisión", icon: "🔍", desc: "Our admissions committee is reviewing your application.", descEs: "Nuestro comité de admisiones está revisando tu solicitud." },
  { key: "interview_scheduled", label: "Interview", labelEs: "Entrevista", icon: "🎙️", desc: "An interview has been scheduled with our admissions advisor.", descEs: "Se ha programado una entrevista con nuestro asesor de admisiones." },
  { key: "scholarship_review", label: "Scholarship Review", labelEs: "Evaluación de beca", icon: "🏆", desc: "Your application is being reviewed for scholarship opportunities.", descEs: "Tu solicitud está en evaluación para determinar las oportunidades de beca." },
  { key: "accepted", label: "Accepted", labelEs: "Admisión aprobada", icon: "✅", desc: "Congratulations! Your scholar has been accepted to Universal One.", descEs: "¡Felicidades! Tu estudiante ha sido aceptado en Universal One." },
  { key: "enrolled", label: "Enrolled", labelEs: "Inscripción completada", icon: "🎓", desc: "Welcome to the Universal One family! Enrollment is complete.", descEs: "¡Bienvenidos a la familia Universal One! La inscripción está completa." },
];

const STATUS_ORDER = STATUS_STEPS.map(s => s.key);

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$", EUR: "€", GBP: "£", MXN: "MX$",
};

export default function Portal() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const [leadId, setLeadId] = useState("");
  const [email, setEmail] = useState("");
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(false);
  const [notice, setNotice] = useState<"access" | "verify" | "logout" | null>(null);
  const queryClient = useQueryClient();

  const { data: lookupData, isLoading, error } = trpc.portal.lookup.useQuery(
    {},
    { enabled: verified, retry: false, staleTime: 0, gcTime: 0 }
  );
  const requestAccess = trpc.enrollment.requestAccess.useMutation();
  const verifyAccess = trpc.enrollment.verifyAccess.useMutation();
  const logout = trpc.enrollment.logout.useMutation();

  // No family identifiers in query URLs or browser storage. Clear cached private
  // views on logout, expiry and navigation away, including the enrollment view.
  const clearPrivateCache = async () => {
    for (const queryKey of [getQueryKey(trpc.portal), getQueryKey(trpc.payment.listByLead), getQueryKey(trpc.enrollment.getMine)]) {
      await queryClient.cancelQueries({ queryKey });
      queryClient.removeQueries({ queryKey });
    }
  };
  useEffect(() => () => {
    queryClient.removeQueries({ queryKey: getQueryKey(trpc.portal) });
  }, [queryClient]);
  useEffect(() => {
    if (!verified) return;
    const expiry = setTimeout(() => {
      setVerified(false);
      setChallengeId(null);
      setCode("");
      void clearPrivateCache();
    }, 60 * 60 * 1000);
    return () => clearTimeout(expiry);
  }, [verified, queryClient]);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      const result = await requestAccess.mutateAsync({ leadId: leadId.trim().toUpperCase(), email: email.trim().toLowerCase(), language });
      setChallengeId(result.challengeId);
      setCode("");
    } catch {
      setNotice("access");
    }
  };
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeId) return;
    setNotice(null);
    try {
      await verifyAccess.mutateAsync({ challengeId, code });
      await clearPrivateCache();
      setCode("");
      setVerified(true);
    } catch {
      setNotice("verify");
    }
  };
  const handleLogout = async () => {
    setVerified(false);
    setChallengeId(null);
    setCode("");
    setLeadId("");
    setEmail("");
    setNotice(null);
    await clearPrivateCache();
    try {
      await logout.mutateAsync();
    } catch {
      setNotice("logout");
    }
  };

  const data = verified && !error ? lookupData : undefined;
  const currentStepIndex = data ? STATUS_ORDER.indexOf(data.status) : -1;
  const currentStatus = data ? STATUS_STEPS.find(s => s.key === data.status) : undefined;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-teal-900 to-slate-900">
      {/* Header */}
      <header lang={language} translate="no" className="notranslate bg-slate-800/80 border-b border-white/10 px-4 py-4 flex flex-wrap items-center justify-between gap-3 sm:px-6">
        <a href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center font-black text-white text-sm">U</div>
          <span className="text-white font-bold">Universal One Academy</span>
        </a>
        <div className="flex flex-wrap items-center gap-3">
          <LanguageSwitcher />
          <a href="/apply">
            <Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-white">{isSpanish ? "Solicitar admisión" : "Apply Now"}</Button>
          </a>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-16">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded-full px-4 py-2 text-sm font-semibold mb-6">
            <Globe className="w-4 h-4" /> {isSpanish ? "Estado de tu solicitud" : "Application status"}
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-white mb-4">
            {isSpanish ? "Da seguimiento a tu " : "Track Your "}<span className="bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">{isSpanish ? "solicitud" : "Application"}</span>
          </h1>
          <p className="text-white/60 text-lg max-w-xl mx-auto">
            {isSpanish ? "Protegemos la información de tu familia. Ingresa tu ID de solicitud y el correo registrado; después confirma el código que recibirás por correo." : "Your family's information is private. Enter your Lead ID and registered email, then confirm the code sent to your inbox."}
          </p>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-white/75">{isSpanish ? "Este portal sirve para dar seguimiento a Admisiones; no es el panel de cursos del estudiante. Las familias actuales pueden abrir el panel de cursos por separado." : "This portal tracks Admissions; it is not the student's course dashboard. Existing families can open the course dashboard separately."}</p>
          <a href="/student-dashboard" className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-teal-200 underline">{isSpanish ? "Familias actuales: panel de cursos del estudiante" : "Existing families: student course dashboard"}</a>
        </motion.div>

        {/* Verified family access — never an email-only or ID-only record lookup. */}
        <Card className="bg-white/5 border-white/10 mb-8">
          <CardContent className="p-6">
            {!verified ? <form onSubmit={challengeId ? handleVerify : handleRequest} className="space-y-4">
              {!challengeId ? <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="portal-lead" className="text-white/70 text-sm mb-2 block">{isSpanish ? "ID de solicitud" : "Lead ID"}</Label>
                  <Input
                    id="portal-lead"
                    name="leadId"
                    autoComplete="off"
                    aria-describedby="portal-lead-help"
                    required
                    value={leadId}
                    onChange={e => setLeadId(e.target.value.toUpperCase())}
                    placeholder={isSpanish ? "Ej.: ABC123XYZ456" : "e.g. ABC123XYZ456"}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30 font-mono tracking-wider"
                    maxLength={32}
                  />
                  <p id="portal-lead-help" className="text-white/50 text-xs mt-1">{isSpanish ? "Lo encontrarás en tu correo de confirmación" : "Provided in your confirmation email"}</p>
                </div>
                <div>
                  <Label htmlFor="portal-email" className="text-white/70 text-sm mb-2 block">{isSpanish ? "Correo electrónico de madre, padre o tutor" : "Parent Email Address"}</Label>
                  <Input
                    id="portal-email"
                    name="email"
                    aria-describedby="portal-email-help"
                    type="email"
                    required
                    maxLength={320}
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                  />
                  <p id="portal-email-help" className="text-white/50 text-xs mt-1">{isSpanish ? "Usa el correo registrado en tu solicitud" : "Use the email registered on your application"}</p>
                </div>
              </div>
              </> : <div className="space-y-3">
                <p role="status" className="text-sm text-teal-100">{isSpanish ? "Si los datos coinciden con una solicitud activa, recibirás un código de 6 dígitos. Revisa tu bandeja de entrada y correo no deseado. El código caduca en 10 minutos; espera al menos un minuto antes de solicitar otro." : "If those details match an active application, a 6-digit code will arrive in your inbox. Check spam too. The code expires in 10 minutes; wait at least one minute before requesting another."}</p>
                <Label htmlFor="portal-code" className="text-white/80">{isSpanish ? "Código de verificación" : "Verification code"}</Label>
                <Input id="portal-code" name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" required maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))} className="bg-white/10 border-white/20 text-white tracking-[0.35em]" aria-describedby="portal-code-help" />
                <p id="portal-code-help" className="text-xs text-white/60">{isSpanish ? "No compartas este código. Nunca te pediremos tu contraseña por correo." : "Do not share this code. We will never ask for your password by email."}</p>
              </div>}
              <Button
                type="submit"
                disabled={requestAccess.isPending || verifyAccess.isPending || (challengeId ? code.length !== 6 : !leadId.trim() || !email.trim())}
                className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold py-3"
              >
                <LockKeyhole className="mr-2 h-4 w-4" />
                {requestAccess.isPending || verifyAccess.isPending ? (isSpanish ? "Procesando..." : "Please wait...") : challengeId ? (isSpanish ? "Verificar y abrir mi solicitud" : "Verify & open my application") : (isSpanish ? "Enviar código de acceso" : "Send access code")}
              </Button>
              {challengeId && <Button type="button" variant="ghost" className="w-full text-teal-200 hover:text-white" disabled={verifyAccess.isPending} onClick={() => { setChallengeId(null); setCode(""); setNotice(null); }}>{isSpanish ? "Corregir datos o solicitar otro código" : "Change details or request another code"}</Button>}
            </form> : <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm text-teal-200"><LockKeyhole className="h-4 w-4" />{isSpanish ? "Sesión privada verificada. Ciérrala al terminar." : "Verified private session. Close it when you finish."}</p>
              <Button onClick={() => void handleLogout()} disabled={logout.isPending} className="bg-teal-700 text-white hover:bg-teal-800"><LogOut className="mr-2 h-4 w-4" />{isSpanish ? "Cerrar sesión privada" : "Close private session"}</Button>
            </div>}
            {notice && <div role="alert" className="mt-4 text-sm text-amber-200">
              {notice === "verify" ? (isSpanish ? "El código es incorrecto o ya caducó. Revisa el código o solicita otro." : "The code is incorrect or expired. Check it or request a new one.") : notice === "logout" ? (isSpanish ? "No pudimos confirmar el cierre de sesión. Inténtalo de nuevo antes de dejar un dispositivo compartido." : "Sign-out could not be confirmed. Try again before leaving a shared device.") : (isSpanish ? "No pudimos procesar la solicitud. Inténtalo más tarde o contacta a admisiones." : "We could not process the request. Try again later or contact admissions.")}
              {notice === "logout" && <Button variant="link" className="text-teal-200" onClick={() => void handleLogout()}>{isSpanish ? "Reintentar cierre" : "Retry sign-out"}</Button>}
            </div>}
          </CardContent>
        </Card>

        {/* Results */}
        {verified && isLoading && <p role="status" className="text-center text-white/70">{isSpanish ? "Cargando tu solicitud..." : "Loading your application..."}</p>}
        {verified && !isLoading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {error || !data ? (
              <Card className="bg-red-500/10 border-red-500/20">
                <CardContent className="p-8 text-center">
                  <div className="text-5xl mb-4">🔍</div>
                  <h3 className="text-white font-bold text-xl mb-2">{error ? (isSpanish ? "No pudimos cargar tu solicitud" : "We could not load your application") : (isSpanish ? "No hay una solicitud vinculada disponible" : "No linked application is available")}</h3>
                  <p className="text-white/60">
                    {isSpanish ? "La sesión pudo haber caducado o cambiado. Cierra esta sesión y solicita un nuevo código. Si necesitas ayuda, " : "Your session may have expired or changed. Close it and request a new code. For help, "}
                    <a href="mailto:admissions@universaloneacademy.com" className="text-teal-400 underline">{isSpanish ? "contacta a admisiones" : "contact admissions"}</a>.
                  </p>
                  <Button type="button" onClick={() => { setVerified(false); setChallengeId(null); setCode(""); void clearPrivateCache(); }} className="mt-4 min-h-11 bg-teal-700 text-white hover:bg-teal-800">{isSpanish ? "Volver a verificar acceso" : "Verify access again"}</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-6">
                {data.status === "enrolled" && (
                  <aside className="h-fit bg-white/5 border border-white/10 rounded-2xl p-4 lg:sticky lg:top-6" aria-label={isSpanish ? "Recursos para familias inscritas" : "Resources for enrolled families"}>
                    <div className="text-white font-bold text-sm mb-3">{isSpanish ? "Servicios estudiantiles" : "Student services"}</div>
                    <nav className="space-y-2">
                      <a href="/student-dashboard" className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-teal-200 hover:bg-white/5">{isSpanish ? "Panel de cursos del estudiante" : "Student course dashboard"}</a>
                      <a href="#application-status" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white transition-colors">
                        <Search className="w-4 h-4 text-teal-300" /> {isSpanish ? "Estado de la solicitud" : "Application status"}
                      </a>
                      <a href="/student/journal" className="flex items-center gap-2 rounded-lg bg-teal-500/15 border border-teal-400/25 px-3 py-2 text-sm font-semibold text-teal-200 hover:bg-teal-500/25 transition-colors">
                        <BookOpen className="w-4 h-4" /> {isSpanish ? "Diario semanal" : "Weekly Journal"}
                      </a>
                      <a href="#team-budget-worksheet" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white transition-colors">
                        <FileText className="w-4 h-4 text-teal-300" /> {isSpanish ? "Presupuesto del equipo" : "Team Budget"}
                      </a>
                    </nav>
                  </aside>
                )}

                <div className="space-y-6">
                {data.status === "enrolled" && (
                  <Card id="team-budget-worksheet" className="border-teal-400/30 bg-gradient-to-r from-teal-900/60 to-slate-900">
                    <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-white">{isSpanish ? "Hoja de trabajo: presupuesto del equipo y compras estratégicas" : "Team Budget & Strategic Shopping Worksheet"}</h3>
                          <p className="mt-1 text-sm text-white/60">{isSpanish ? "Guía de planificación imprimible para el fondo común de tarjetas del equipo de seis deportistas, las compras estratégicas, las salidas, las tareas domésticas y la aprobación del supervisor de la residencia." : "Printable planning guide for the six-athlete team card pool, strategic shopping, outings, chores, and dorm supervisor sign-off."}</p>
                        </div>
                      </div>
                      <a href="/manus-storage/team_budget_worksheet_669ef23d.pdf" target="_blank" rel="noopener noreferrer" className="shrink-0">
                        <Button className="w-full gap-2 bg-teal-600 text-white hover:bg-teal-700 sm:w-auto">
                          {isSpanish ? "Abrir hoja de trabajo" : "Open Worksheet"} <ExternalLink className="h-4 w-4" />
                        </Button>
                      </a>
                    </CardContent>
                  </Card>
                )}
                {/* Status Card */}
                <Card id="application-status" className="bg-white/5 border-white/10">
                  <CardHeader>
                    <div className="flex flex-col items-start justify-between gap-3 sm:flex-row">
                      <div>
                        <CardTitle className="break-words text-white text-2xl">{data.studentFirstName} {data.studentLastName}</CardTitle>
                        <p className="text-white/50 text-sm mt-1">{isSpanish ? "ID de solicitud:" : "Lead ID:"} <span className="font-mono text-teal-400">{data.leadId}</span></p>
                        {data.studentId && (
                          <p className="text-white/50 text-sm">{isSpanish ? "ID del estudiante:" : "Student ID:"} <span className="font-mono text-amber-400">{data.studentId}</span></p>
                        )}
                      </div>
                      <Badge className="bg-teal-600/20 text-teal-300 border-teal-500/30 text-sm px-3 py-1">
                        {currentStatus ? (isSpanish ? currentStatus.labelEs : currentStatus.label) : data.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Progress Steps */}
                    <div className="space-y-3 mb-6">
                      {STATUS_STEPS.filter(s => !["declined", "withdrawn"].includes(s.key)).map((step, idx) => {
                        const isCompleted = false; // The current API state does not prove every earlier optional stage occurred.
                        const isCurrent = idx === currentStepIndex;
                        const isPending = idx > currentStepIndex;
                        return (
                          <div
                            key={step.key}
                            className={`flex items-start gap-4 p-4 rounded-xl transition-all ${
                              isCurrent ? "bg-teal-600/20 border-2 border-teal-500/50" :
                              isCompleted ? "bg-emerald-600/10 border border-emerald-500/20" :
                              "bg-white/3 border border-white/5 opacity-40"
                            }`}
                          >
                            <span className="text-2xl flex-shrink-0">{step.icon}</span>
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`font-bold ${isCurrent ? "text-teal-300" : isCompleted ? "text-emerald-400" : "text-white/50"}`}>
                                  {isSpanish ? step.labelEs : step.label}
                                </span>
                                {isCurrent && <Badge className="bg-teal-500/20 text-teal-300 border-teal-500/30 text-xs">{isSpanish ? "Etapa actual" : "Current"}</Badge>}
                                {isCompleted && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                              </div>
                              {(isCurrent || isCompleted) && (
                                <p className="text-white/50 text-sm mt-1">{isSpanish ? step.descEs : step.desc}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Scholarship Award */}
                    {data.scholarshipName && (
                      <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/30 rounded-2xl p-6 mb-4">
                        <div className="flex items-center gap-3 mb-4">
                          <Award className="w-6 h-6 text-amber-400" />
                          <h3 className="text-amber-300 font-black text-lg">{isSpanish ? "Beca otorgada" : "Scholarship Award"}</h3>
                        </div>
                        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                          <div>
                            <div className="text-white/40 text-xs uppercase tracking-wider mb-1">{isSpanish ? "Nombre de la beca" : "Award Name"}</div>
                            <div className="text-white font-bold">{data.scholarshipName}</div>
                          </div>
                          <div>
                            <div className="text-white/40 text-xs uppercase tracking-wider mb-1">{isSpanish ? "Porcentaje de la beca" : "Award Percentage"}</div>
                            <div className="text-amber-400 font-black text-2xl">{data.scholarshipPercent}%</div>
                          </div>
                          <div>
                            <div className="text-white/40 text-xs uppercase tracking-wider mb-1">{isSpanish ? "Monto de la beca" : "Scholarship Amount"}</div>
                            <div className="text-emerald-400 font-bold text-lg">{parseFloat(data.scholarshipAmount ?? "0").toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-white/40 text-xs uppercase tracking-wider mb-1">{isSpanish ? "Tu inversión" : "Your Investment"}</div>
                            <div className="text-white font-bold text-lg">{parseFloat(data.familyInvestment ?? "0").toLocaleString()}</div>
                          </div>
                          {data.startDate && (
                            <div>
                              <div className="text-white/40 text-xs uppercase tracking-wider mb-1">{isSpanish ? "Fecha de inicio" : "Start Date"}</div>
                              <div className="text-white font-semibold">{data.startDate}</div>
                            </div>
                          )}
                          {data.residentialPlacement && (
                            <div>
                              <div className="text-white/40 text-xs uppercase tracking-wider mb-1">{isSpanish ? "Campus asignado" : "Campus Placement"}</div>
                              <div className="text-white font-semibold">{data.residentialPlacement}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <a href="/enrollment" className="mb-4 inline-flex min-h-11 items-center rounded-lg border border-teal-300/30 px-4 py-2 text-sm font-semibold text-teal-200">{isSpanish ? "Continuar mi expediente protegido (verificación de correo)" : "Continue my protected enrollment file (email verification)"}</a>
                    {/* Next Steps */}
                    <div className="bg-white/5 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="w-4 h-4 text-teal-400" />
                        <span className="text-white/70 text-sm font-semibold">{isSpanish ? "Qué sigue" : "What Happens Next"}</span>
                      </div>
                      <p className="text-white/50 text-sm">
                        {data.status === "prospective" && (isSpanish ? "Admisiones revisará tu solicitud y te contactará sobre los siguientes pasos. Los tiempos y lugares disponibles varían." : "Admissions will review your application and contact you about next steps. Response timing and available places vary.")}
                        {data.status === "under_review" && (isSpanish ? "Tu solicitud está en revisión. Admisiones te contactará si requiere información adicional." : "Your application is being reviewed. Admissions will contact you if additional information is needed.")}
                        {data.status === "interview_scheduled" && (isSpanish ? "Revisa tu correo electrónico para conocer los detalles de la entrevista. Prepárate para conversar sobre las metas e intereses de tu estudiante." : "Please check your email for interview details. Prepare to discuss your scholar's goals and interests.")}
                        {data.status === "scholarship_review" && (isSpanish ? "Nuestro comité de becas está revisando tu solicitud. Te comunicaremos la decisión en breve." : "Our scholarship committee is reviewing your application. A decision will be communicated shortly.")}
                        {data.status === "accepted" && (isSpanish ? "¡Felicidades! Revisa tu correo electrónico para consultar tu paquete oficial de aceptación, la carta de otorgamiento de beca y las instrucciones de inscripción." : "Congratulations! Please check your email for your official Acceptance Package, Scholarship Award Letter, and enrollment instructions.")}
                        {data.status === "enrolled" && (isSpanish ? "¡Bienvenidos a Universal One! Tu asesor de admisiones se pondrá en contacto contigo para compartir los detalles de la orientación y los siguientes pasos." : "Welcome to Universal One! Your Admissions Advisor will be in touch with orientation details and next steps.")}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Residency Sports VIP CTA */}
                <Card className="bg-gradient-to-r from-amber-900/40 to-orange-900/30 border-amber-500/30">
                  <CardContent className="p-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center shrink-0">
                        <Trophy className="w-6 h-6 text-amber-400" />
                      </div>
                      <div>
                        <div className="text-white font-bold mb-1">Residency Sports VIP</div>
                        <div className="text-white/50 text-sm">{isSpanish ? "Plataforma de residencia deportiva de élite y reclutamiento; explora oportunidades en el deporte." : "Elite sports residency & recruitment platform — explore athletic opportunities."}</div>
                      </div>
                    </div>
                    <a href="https://residencysports.vip/" target="_blank" rel="noopener noreferrer" className="shrink-0">
                      <Button className="bg-amber-600 hover:bg-amber-500 text-white gap-2 whitespace-nowrap">
                        {isSpanish ? "Visitar sitio" : "Visit Site"} <ExternalLink className="w-4 h-4" />
                      </Button>
                    </a>
                  </CardContent>
                </Card>

                {/* Contact CTA */}
                <Card className="bg-white/5 border-white/10">
                  <CardContent className="p-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="text-white font-bold mb-1">{isSpanish ? "¿Tienes preguntas?" : "Have questions?"}</div>
                      <div className="text-white/50 text-sm">{isSpanish ? "Nuestro equipo de admisiones está aquí para ayudarte." : "Our Admissions team is here to help."}</div>
                    </div>
                    <a href="mailto:admissions@universaloneacademy.com">
                      <Button className="bg-teal-600 hover:bg-teal-700 text-white">
                        {isSpanish ? "Contáctanos" : "Contact Us"} <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </a>
                  </CardContent>
                </Card>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Public information contains no family records. */}
        {!verified && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
              {[
                { key: "submit", icon: "📬", title: isSpanish ? "Enviar solicitud" : "Submit Application", desc: isSpanish ? "Completa el formulario de interés del estudiante para iniciar tu proceso de admisiones." : "Complete the Student Interest Form to begin your admissions journey.", link: "/apply", cta: isSpanish ? "Solicitar admisión" : "Apply Now", external: false },
                { key: "track", icon: "🔍", title: isSpanish ? "Consultar estado" : "Track Status", desc: isSpanish ? "Confirma el código enviado al correo registrado para consultar tu solicitud de forma privada." : "Confirm the code sent to your registered email to privately view your application.", link: "#", cta: isSpanish ? "Ingresa tus datos arriba" : "Enter Above", external: false },
                { key: "scholarships", icon: "🏆", title: isSpanish ? "Becas y reconocimientos" : "Scholarship Awards", desc: isSpanish ? "Las becas requieren revisión individual; no se garantiza una beca." : "Scholarships require individual review; an award is not guaranteed.", link: "/apply", cta: isSpanish ? "Más información" : "Learn More", external: false },
              ].map(card => (
                <div key={card.key} className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
                  <div className="text-4xl mb-3">{card.icon}</div>
                  <div className="text-white font-bold mb-2">{card.title}</div>
                  <div className="text-white/50 text-sm mb-4">{card.desc}</div>
                  <a href={card.link}>
                    <Button size="sm" variant="outline" className="border-white/20 text-white/70 hover:text-white bg-transparent text-xs">
                      {card.cta}
                    </Button>
                  </a>
                </div>
              ))}
            </div>

            {/* Residency Sports VIP Banner */}
            <div className="mt-6 bg-gradient-to-r from-amber-900/40 to-orange-900/30 border border-amber-500/30 rounded-2xl p-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <div className="text-white font-bold text-lg">Residency Sports VIP</div>
                  <div className="text-white/50 text-sm">{isSpanish ? "Explora programas de residencia deportiva de élite y oportunidades de reclutamiento deportivo." : "Explore elite sports residency programs and athletic recruitment opportunities."}</div>
                </div>
              </div>
              <a href="https://residencysports.vip/" target="_blank" rel="noopener noreferrer" className="shrink-0">
                <Button className="bg-amber-600 hover:bg-amber-500 text-white gap-2">
                  <Trophy className="w-4 h-4" /> {isSpanish ? "Visitar sitio" : "Visit Site"} <ExternalLink className="w-4 h-4" />
                </Button>
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
