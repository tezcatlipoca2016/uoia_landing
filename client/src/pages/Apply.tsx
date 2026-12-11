import { useNativeStaticCopy } from "@/lib/nativeStaticCopy";
import Footer from "@/components/Footer";
import { useState, useEffect, useRef } from "react";
import { applicationAnswerLabel, scholarshipBudgetLabel, academicStandingLabel, applicationStages, applicationFieldStage, applicationMessage, validateApplicationStage, journeyFieldNames, type ApplicationStage, type JourneyIssue } from "@/lib/admissionsJourney";
import { JourneyErrors, JourneyFieldError } from "@/lib/JourneyFeedback";
import NavBar from "@/components/NavBar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { ArrowRight, Globe, Award, CheckCircle, MapPin, DollarSign, CreditCard, Loader2, RefreshCw, TrendingUp, ChevronDown, ChevronUp, Plus, Trash2, Info, AlertTriangle, X, Briefcase, GraduationCap, FileText, User } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import ParentResourcesCard from "@/components/ParentResourcesCard";
import EnrollmentRequirements from "@/components/EnrollmentRequirements";
import EnrollmentCountrySelect from "@/components/EnrollmentCountrySelect";
import { enrollmentIdentityHelp } from "@/components/EnrollmentIdentityOptions";

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$", EUR: "€", GBP: "£", MXN: "MX$",
};

const LOCATION_FLAGS: Record<string, string> = {
  merida: "🇲🇽", usa_residency: "🇺🇸", online: "💻",
};

const STATUS_STEPS = [
  { key: "prospective", label: "Inquiry Received", icon: "📬" },
  { key: "under_review", label: "Under Review", icon: "🔍" },
  { key: "interview_scheduled", label: "Interview", icon: "🎙️" },
  { key: "scholarship_review", label: "Scholarship Review", icon: "🏆" },
  { key: "accepted", label: "Accepted", icon: "✅" },
  { key: "enrolled", label: "Enrolled", icon: "🎓" },
];

const ADMISSIONS_COPY = {
  en: {
    badge: "Admissions · Find your pathway first",
    title: "Choose the program that fits your student",
    subtitle: "Select a pathway first. We will then show only the relevant tuition, what is included, and the next step—before you share family information.",
    step: "Step 1 of 4 · Your plans",
    priceLater: "Select to view tuition, cadence, and inclusions",
    selected: "Selected pathway",
    tuition: "Starting tuition",
    tuitionNote: "The displayed amount is the program's starting tuition. Final tuition, housing, payment cadence, scholarships, and availability are confirmed individually by Admissions.",
    formGateTitle: "Choose a pathway to continue",
    formGateBody: "Select the program that best fits your student. You will see the relevant tuition and program details before entering contact information.",
    changePath: "Change pathway",
    scholarshipNote: "Scholarships are considered through an individual review. Availability, award amount, and eligibility vary by program and family circumstances; awards are not guaranteed.",
    responseNote: "Admissions reviews each inquiry individually. Response timing and available places vary by program and season.",
    progress: ["Choose your pathway", "Share student details", "Admissions follow-up"],
    progressLabel: "Application progress",
  },
  es: {
    badge: "Admisiones · Primero encuentra tu ruta",
    title: "Elige el programa ideal para tu estudiante",
    subtitle: "Primero selecciona una ruta. Después verás solamente la colegiatura relevante, qué incluye y el siguiente paso, antes de compartir información familiar.",
    step: "Paso 1 de 4 · Tus planes",
    priceLater: "Selecciona para ver colegiatura, modalidad de pago e inclusiones",
    selected: "Ruta seleccionada",
    tuition: "Colegiatura inicial",
    tuitionNote: "El monto mostrado es la colegiatura inicial del programa. Admisiones confirma individualmente la colegiatura final, alojamiento, modalidad de pago, becas y disponibilidad.",
    formGateTitle: "Elige una ruta para continuar",
    formGateBody: "Selecciona el programa que mejor se adapte a tu estudiante. Verás los detalles y la colegiatura relevantes antes de ingresar información de contacto.",
    changePath: "Cambiar de ruta",
    scholarshipNote: "Las becas se consideran mediante una revisión individual. La disponibilidad, el monto y la elegibilidad varían según el programa y las circunstancias familiares; no están garantizadas.",
    responseNote: "Admisiones revisa cada consulta individualmente. Los tiempos de respuesta y los lugares disponibles varían por programa y temporada.",
    progress: ["Elige tu ruta", "Comparte datos del estudiante", "Seguimiento de Admisiones"],
    progressLabel: "Progreso de solicitud",
  },
} as const;

export default function Apply() {
  const nativeCopy = useNativeStaticCopy();
  const { language } = useLanguage();
  const copy = ADMISSIONS_COPY[language];
  const [submitted, setSubmitted] = useState(false);
  const [stage, setStage] = useState<ApplicationStage>(1);
  const [needsGuidance, setNeedsGuidance] = useState(false);
  const [plans, setPlans] = useState({ campus: "", entryPeriod: "", expectedGrade: "" });
  const [contactPreference, setContactPreference] = useState<"email" | "phone">("email");
  const [acknowledged, setAcknowledged] = useState(false);
  const [issues, setIssues] = useState<JourneyIssue[]>([]);
  const [focusField, setFocusField] = useState<string | null>(null);
  const previousStage = useRef(stage);
  useEffect(() => {
    if (focusField) {
      document.getElementById(`apply-${focusField}`)?.focus();
      setFocusField(null);
    } else if (previousStage.current !== stage) document.getElementById("application-stage-heading")?.focus();
    previousStage.current = stage;
  }, [stage, focusField]);

  const [leadId, setLeadId] = useState("");
  const [selectedProgramId, setSelectedProgramId] = useState<number | undefined>();
  const [form, setForm] = useState({
    studentFirstName: "", studentLastName: "", studentAge: "",
    parentName: "", parentEmail: "", parentPhone: "",
    country: "", academicInterest: "", inquiryType: "", message: "", referralName: "",
  });
  const [scholarshipRequest, setScholarshipRequest] = useState(false);
  const [monthlyBudget, setMonthlyBudget] = useState("");
  const [scholarshipEssay, setScholarshipEssay] = useState("");
  const [gradesDescription, setGradesDescription] = useState("");
  const [extracurriculars, setExtracurriculars] = useState("");
  // Returning student state
  const [isReturning, setIsReturning] = useState(false);
  const [existingStudentId, setExistingStudentId] = useState("");
  const [currentTuition, setCurrentTuition] = useState("");
  const [tuitionCurrency, setTuitionCurrency] = useState("MXN");
  const [enrollmentYear, setEnrollmentYear] = useState("");
  const [yearsEnrolled, setYearsEnrolled] = useState("");
  // Multi-student family
  type ReturningStudent = { id: string; name: string; previousTuition: string; currency: string };
  const [returningStudents, setReturningStudents] = useState<ReturningStudent[]>([]);
  // Scholarship attendance compliance
  const [scholarshipAttendanceViolation, setScholarshipAttendanceViolation] = useState<boolean | null>(null);
  const [attendanceViolationDetails, setAttendanceViolationDetails] = useState("");
  // Tooltip visibility
  const [showProjectionTooltip, setShowProjectionTooltip] = useState(false);

  // Apply mode: student enrollment vs staff/work-with-us
  const [applyMode, setApplyMode] = useState<"student" | "staff">("student");

  // Staff application form state
  const [staffForm, setStaffForm] = useState({
    fullName: "", email: "", phone: "", positionInterest: "", coverLetter: "",
  });
  const [staffSubmitted, setStaffSubmitted] = useState(false);
  const [staffAppId, setStaffAppId] = useState("");

  const staffSubmitMutation = trpc.staffApplications.submit.useMutation({
    onSuccess: (data) => {
      setStaffAppId(data.appId);
      setStaffSubmitted(true);
      toast.success(nativeCopy("Application submitted! We will be in touch shortly."));
    },
    onError: () => toast.error(nativeCopy("Something went wrong. Please try again.")),
  });

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffForm.fullName || !staffForm.email || !staffForm.positionInterest) {
      toast.error(nativeCopy("Please fill in your name, email, and position of interest."));
      return;
    }
    staffSubmitMutation.mutate({
      fullName: staffForm.fullName,
      email: staffForm.email,
      phone: staffForm.phone || undefined,
      positionInterest: staffForm.positionInterest,
      coverLetter: staffForm.coverLetter || undefined,
    });
  };

  // Compute 6% annual increase projections
  const tuitionNum = parseFloat(currentTuition.replace(/,/g, "")) || 0;
  const INCREASE_RATE = 0.06;
  const nextYearTuition = tuitionNum > 0 ? tuitionNum * (1 + INCREASE_RATE) : 0;
  const year2Tuition = nextYearTuition * (1 + INCREASE_RATE);
  const year3Tuition = year2Tuition * (1 + INCREASE_RATE);
  const currencySymbol: Record<string, string> = { MXN: "MX$", USD: "$", EUR: "€", GBP: "£" };

  // Multi-student helpers
  const addReturningStudent = () => {
    setReturningStudents(prev => [...prev, { id: crypto.randomUUID(), name: "", previousTuition: "", currency: "MXN" }]);
  };
  const removeReturningStudent = (id: string) => {
    setReturningStudents(prev => prev.filter(s => s.id !== id));
  };
  const updateReturningStudent = (id: string, field: keyof ReturningStudent, value: string) => {
    setReturningStudents(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const { data: programsList } = trpc.programs.list.useQuery();
  const submitMutation = trpc.admissions.submit.useMutation({
    onSuccess: (data) => {
      setLeadId(data.leadId);
      setSubmitted(true);
      toast.success(language === "es" ? "Solicitud recibida para revisión de Admisiones." : "Application received for Admissions review.");
    },
    onError: (error) => {
      const isValidationError = error.data?.code === "BAD_REQUEST";
      toast.error(isValidationError
        ? (language === "es" ? "Revisa el correo y los campos obligatorios antes de enviar." : "Please check the email address and required fields, then try again.")
        : (language === "es" ? "No pudimos guardar la solicitud en este momento. Inténtalo de nuevo o contacta a Admisiones." : "We could not save the application right now. Please try again or contact Admissions."),
      );
    },
  });

  const selectedProgram = programsList?.find(p => p.id === selectedProgramId);
  const meridaProgram = programsList?.find(p => p.location === "merida");
  const selectMeridaPathway = () => {
    if (meridaProgram) { setSelectedProgramId(meridaProgram.id); setNeedsGuidance(false); }
  };

  const journeyDraft = { ...form, programId: selectedProgramId, needsGuidance, contactPreference, scholarshipRequest, monthlyBudget, isReturning, enrollmentYear, yearsEnrolled, acknowledged };
  const advanceStage = () => {
    const validation = validateApplicationStage(journeyDraft, stage);
    setIssues(validation);
    if (!validation.length) setStage(previous => Math.min(4, previous + 1) as ApplicationStage);
  };
  const editStage = (next: ApplicationStage, field?: string) => {
    setStage(next);
    if (field) setFocusField(field);
  };
  const fieldError = (field: string) => <JourneyFieldError prefix="apply" field={field} issues={issues} language={language} />;
  const fieldAccessibility = (field: string) => ({
    id: `apply-${field}`, name: field,
    "aria-invalid": issues.some(issue => issue.field === field) || undefined,
    "aria-describedby": `${issues.some(issue => issue.field === field) ? `apply-${field}-error ` : ""}apply-form-help${field === "studentAge" ? " apply-age-help" : ""}`,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stage < 4) { advanceStage(); return; }
    const validation = validateApplicationStage(journeyDraft);
    setIssues(validation);
    if (validation.length) return;
    const studentFirstName = form.studentFirstName.trim();
    const studentLastName = form.studentLastName.trim();
    const parentName = form.parentName.trim();
    const parentEmail = form.parentEmail.trim();
    const studentAge = form.studentAge.trim();
    submitMutation.mutate({
      ...form,
      studentFirstName,
      studentLastName,
      parentName,
      parentEmail,
      parentPhone: form.parentPhone.trim() || undefined,
      country: form.country.trim() || undefined,
      academicInterest: form.academicInterest || undefined,
      inquiryType: form.inquiryType || undefined,
      message: applicationMessage(form.message, { ...plans, contactPreference, needsGuidance }),
      referralName: form.referralName.trim() || undefined,
      preferredLanguage: language,
      studentAge: studentAge ? Number(studentAge) : undefined,
      programId: needsGuidance ? undefined : selectedProgramId,
      entryPoint: "website",
      scholarshipRequest,
      monthlyBudget: scholarshipRequest ? monthlyBudget : undefined,
      scholarshipEssay: scholarshipRequest ? scholarshipEssay : undefined,
      gradesDescription: scholarshipRequest ? gradesDescription : undefined,
      extracurriculars: scholarshipRequest ? extracurriculars : undefined,
      // Returning student fields
      isReturning,
      existingStudentId: isReturning ? existingStudentId : undefined,
      currentTuition: isReturning && tuitionNum > 0 ? currentTuition : undefined,
      tuitionCurrency: isReturning ? tuitionCurrency : undefined,
      enrollmentYear: isReturning && enrollmentYear ? parseInt(enrollmentYear) : undefined,
      yearsEnrolled: isReturning && yearsEnrolled ? parseInt(yearsEnrolled) : undefined,
      nextYearTuition: isReturning && nextYearTuition > 0 ? nextYearTuition.toFixed(2) : undefined,
      returningStudents: isReturning && returningStudents.length > 0
        ? JSON.stringify(returningStudents.map(s => ({
            name: s.name,
            previousTuition: s.previousTuition,
            nextTuition: s.previousTuition ? (parseFloat(s.previousTuition) * 1.06).toFixed(2) : "",
            currency: s.currency,
          })))
        : undefined,
      scholarshipAttendanceViolation: isReturning && scholarshipAttendanceViolation !== null ? scholarshipAttendanceViolation : undefined,
      attendanceViolationDetails: isReturning && scholarshipAttendanceViolation ? attendanceViolationDetails : undefined,
    });
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full text-center"
        >
          <div className="text-8xl mb-6">🎉</div>
          <h1 className="text-4xl font-black text-gray-900 mb-4">{nativeCopy("Application Received!")}</h1>
          <p className="text-xl text-gray-600 mb-8">
            {nativeCopy(" Welcome to the Universal One admissions journey. Your Lead ID is: ")}</p>
          <div className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-3xl font-black py-6 px-10 rounded-2xl mb-8 shadow-xl tracking-widest">
            {leadId}
          </div>
          <p className="text-gray-600 mb-8 text-lg">{copy.responseNote}</p>
          <div className="notranslate mb-8 rounded-2xl border border-emerald-200 bg-white p-6 text-left shadow-sm" translate="no" lang={language}>
            <h2 className="text-xl font-black text-slate-950">{language === "es" ? "Solicitud recibida; aún no es una admisión ni inscripción confirmada" : "Application received; admission and enrollment are not yet confirmed"}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{language === "es" ? "Guarda tu ID. Consulta el estado mediante verificación de correo o continúa tu expediente protegido cuando corresponda. Si ya tienes documentos anteriores, consulta a Admisiones antes de volver a cargarlos." : "Keep your Lead ID. Check status with email verification, or continue your protected enrollment file when applicable. If you have older documents on file, ask Admissions before uploading replacements."}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href="/portal" className="inline-flex min-h-11 items-center rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white">{language === "es" ? "Consultar estado de solicitud" : "Check application status"}</a>
              <a href="/enrollment" className="inline-flex min-h-11 items-center rounded-xl border border-emerald-800 px-5 py-3 text-sm font-bold text-emerald-900">{language === "es" ? "Continuar expediente protegido" : "Continue protected enrollment file"}</a>
            </div>
          </div>
          {/* Admissions Journey Steps */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-teal-100 mb-8 text-left">
            <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">{nativeCopy("Your Admissions Journey")}</h3>
            <div className="space-y-4">
              {STATUS_STEPS.map((step, idx) => (
                <div key={step.key} className={`flex items-center gap-4 p-3 rounded-xl ${idx === 0 ? "bg-teal-50 border-2 border-teal-300" : "opacity-50"}`}>
                  <span className="text-2xl">{step.icon}</span>
                  <div>
                    <div className="font-semibold text-gray-900">{nativeCopy(step.label)}</div>
                    {idx === 0 && <div className="text-sm text-teal-600 font-medium">{nativeCopy("Current Stage ✓")}</div>}
                  </div>
                  {idx === 0 && <CheckCircle className="ml-auto w-5 h-5 text-teal-600" />}
                </div>
              ))}
            </div>
          </div>

          <div className="mb-8 text-left"><EnrollmentRequirements isSpanish={language === "es"} country={form.country} /></div>

          <div className="mb-8 rounded-2xl border border-teal-200 bg-white p-6 text-left">
            <h2 className="text-xl font-bold text-gray-900">{language === "es" ? "Visita opcional" : "Optional visit"}</h2>
            <p className="mt-2 text-sm text-gray-600">{language === "es" ? "No necesitas una visita antes de solicitar admisión. Las visitas están sujetas a confirmación. Los pagos en línea permanecen deshabilitados; Admisiones confirma los pasos y acuerdos aplicables." : "A visit is not required to apply. Visits are subject to confirmation. Online payments remain unavailable; Admissions confirms any applicable next steps and arrangements."}</p>
            <a href="/schedule-visit" className="mt-3 inline-flex min-h-11 items-center font-bold text-teal-800 underline">{language === "es" ? "Solicitar una visita" : "Request a visit"}</a>
            <a href="/track-selection" className="mt-3 flex min-h-11 items-center font-bold text-violet-800 underline">{language === "es" ? "Compartir preferencias de talleres STEAM (opcional)" : "Share STEAM track preferences (optional)"}</a>
          </div>
          <Button
            onClick={() => window.location.href = "/"}
            variant="outline"
            className="border-teal-300 text-teal-700 hover:bg-teal-50 font-bold px-8 py-3 text-lg"
          >
            {nativeCopy(" Return to Home ")}<ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="notranslate min-h-screen bg-gradient-to-br from-slate-900 via-teal-900 to-slate-900"
      translate="no"
      lang={language === "es" ? "es-MX" : "en"}
      data-translation-safe-form="admissions"
    >
      <NavBar />
      {/* Hero */}
      <div className="relative px-4 pb-8 pt-28 text-center overflow-hidden sm:px-6 sm:pb-12 sm:pt-32">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-teal-400 rounded-full blur-3xl -mr-48 -mt-48" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-400 rounded-full blur-3xl -ml-48 -mb-48" />
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
          <Badge className="mb-4 max-w-full whitespace-normal border-teal-500/30 bg-teal-500/20 px-3 py-2 text-center text-xs text-teal-300 sm:text-sm">
            ✨ {copy.badge}
          </Badge>
          <h1 className="mx-auto mb-4 max-w-3xl text-[2rem] leading-tight font-black text-white sm:text-4xl lg:text-5xl">
            {copy.title}
          </h1>
          <p className="mx-auto mb-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
            {copy.subtitle}
          </p>
          <div className="mx-auto grid max-w-xl grid-cols-2 gap-3 text-left text-xs text-white/80 sm:flex sm:flex-wrap sm:justify-center sm:gap-5 sm:text-sm">
            {[language === "es" ? "Educación bilingüe" : "Bilingual education", language === "es" ? "Rutas internacionales" : "International pathways", language === "es" ? "Opciones presenciales y en línea" : "In-person and online options", language === "es" ? "Revisión individual" : "Individual review"].map(item => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 shrink-0 text-teal-400" />
                {item}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pb-20">
        <nav className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-4" aria-label={copy.progressLabel}>
          <p className="mb-3 text-sm font-bold text-teal-100" aria-live="polite">{language === "es" ? `Paso ${stage} de 4` : `Step ${stage} of 4`}</p>
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">{applicationStages[language].map((label, index) => <li key={index} aria-current={stage === index + 1 ? "step" : undefined} className={`border-t-4 pt-2 text-sm ${stage === index + 1 ? "border-teal-300 text-white font-bold" : "border-white/20 text-white/70"}`}>{index + 1}. {label}</li>)}</ol>
        </nav>
        <section className="mb-6 flex flex-col gap-3 rounded-2xl border border-teal-300/20 bg-teal-400/5 p-4 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-black text-white">
              <Globe className="h-5 w-5 text-teal-400" /> {language === "es" ? "Elige tu ruta · sin visita ni pago obligatorios" : "Choose your pathway · no visit or payment required"}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-white/60">{language === "es" ? "Primero elige la ruta de tu estudiante. No se solicita información personal ni pago en este paso." : "Choose your student's pathway first. No personal information or payment is requested at this step."}</p>
          </div>
          {selectedProgram && <Badge className="shrink-0 border-teal-300/30 bg-teal-400/15 px-3 py-1.5 text-teal-100">{copy.selected}: {nativeCopy(selectedProgram.name)}</Badge>}
        </section>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Program Cards */}
        <fieldset hidden={stage !== 1 && applyMode === "student"} className="lg:col-span-1 min-w-0 space-y-4"><legend className="sr-only">{language === "es" ? "Rutas de programa disponibles" : "Available program pathways"}</legend>
          {/* Mérida School Year Tuition — prices revealed on selection */}
          <section id="tuition" className={`flex flex-col rounded-2xl border bg-gradient-to-br from-orange-500/20 to-yellow-500/20 p-4 transition-colors ${selectedProgram?.location === "merida" ? "border-teal-300 shadow-lg shadow-teal-500/10" : "border-orange-400/40"}`}>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
              <span className="text-2xl">🇲🇽</span>
              <div>
                <div className="text-orange-300 font-bold text-sm">{nativeCopy("UNI1 Mérida School Year — 2026/2027")}</div>
                <div className="text-white/45 text-xs">{nativeCopy("Conkal Campus · Mérida, Yucatán")}</div>
              </div>
              </div>
              {selectedProgram?.location === "merida" && <CheckCircle className="h-5 w-5 shrink-0 text-teal-300" />}
            </div>

            {/* Scholarship content appears after both tuition options */}
            <div id="scholarships" className="order-3 mt-4 bg-amber-400/10 border border-amber-300/30 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-400/15 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-amber-200 text-sm font-black">{nativeCopy("Scholarships & Becas Available")}</h3>
                  <p className="text-white/70 text-xs leading-relaxed mt-1.5">
                    {nativeCopy(" Merit, need-based, athletic, STEAM excellence, and sibling awards are reviewed individually with every application. ")}</p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  selectMeridaPathway();
                  setScholarshipRequest(true);
                  document.getElementById("application-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="mt-3 w-full bg-amber-400 hover:bg-amber-300 text-slate-900 font-black text-xs"
              >
                {nativeCopy(" Explore Scholarships / Becas ")}<ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </div>

            <p className="order-1 text-white/65 text-xs leading-relaxed mb-3">
              {language === "es" ? "Elige la modalidad diurna o residencial para seleccionar Mérida como la ruta de tu estudiante." : "Choose the day or residential option to select Mérida as your student's pathway."}
            </p>

            <Accordion type="single" collapsible onValueChange={(value) => { if (value) selectMeridaPathway(); }} className="order-2 flex flex-col gap-3">
              <AccordionItem value="residential" className="order-2 rounded-xl border border-white/15 bg-white/5 px-3 last:border-b">
                <AccordionTrigger className="py-3 hover:no-underline [&>svg]:text-orange-300">
                  <div className="pr-3">
                    <div className="text-white text-sm font-black">{nativeCopy("🏠 Residential Program — With Housing")}</div>
                    <div className="text-white/50 text-xs mt-1 font-normal">{nativeCopy("For students joining UNI1 from outside the Mérida area")}</div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-3">
                  <div className="rounded-lg bg-black/15 border border-white/10 px-3 py-3">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="text-2xl font-black text-white">{nativeCopy("MX$25,000")}</span>
                      <span className="text-orange-300 text-xs font-semibold">/ month</span>
                    </div>
                    <p className="text-white/65 text-xs mt-1.5">{nativeCopy("Tuition + student housing included. Designed for learners arriving from elsewhere in Mexico, the U.S., Europe, and other regions.")}</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="day-student" className="order-1 rounded-xl border-2 border-teal-300/70 bg-teal-400/10 px-3 shadow-lg shadow-teal-500/10 last:border-b">
                <AccordionTrigger className="py-3 hover:no-underline [&>svg]:text-orange-300">
                  <div className="pr-3 text-left">
                    <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-teal-300 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-slate-950">
                      <CheckCircle className="h-3 w-3" /> {language === "es" ? "La opción más elegida" : "Most families start here"}
                    </div>
                    <div className="text-white text-sm font-black">{nativeCopy("🏫 UNI1 Mérida Campus — Day Student")}</div>
                    <div className="text-white/50 text-xs mt-1 font-normal">{nativeCopy("For students who commute from home · Housing not included")}</div>
                    <div className="mt-2 text-xs font-black text-teal-200">
                      {language === "es" ? "↓ Ver colegiaturas y cuotas" : "↓ View tuition and fees"}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-3">
                  <div className="rounded-lg bg-black/15 border border-white/10 px-3 py-3">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="text-2xl font-black text-white">{nativeCopy("MX$15,000")}</span>
                      <span className="text-orange-300 text-xs font-semibold">/ month</span>
                    </div>
                    <p className="text-white/65 text-xs mt-1.5">{nativeCopy("Monthly academic tuition. Students attend campus each day and commute from home.")}</p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => {
                      selectMeridaPathway();
                      document.getElementById("application-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className="mt-3 w-full bg-teal-400 font-black text-slate-950 shadow-md hover:bg-teal-300"
                  >
                    {language === "es" ? "Haz clic aquí para explorar gratis" : "Click here to start exploring free"} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                  <p className="mt-2 text-center text-[11px] font-semibold text-teal-100/80">
                    {language === "es" ? "Sin pago ni información personal en este paso." : "No payment or personal information is needed at this step."}
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <p className="order-4 text-white/40 text-xs mt-4">
              {nativeCopy(" Scholarships are awarded at acceptance. Start an application to request a personal scholarship review. ")}</p>
          </section>
          {programsList?.filter(prog => ["usa_residency", "online"].includes(prog.location) && !/gap[ -]?year/i.test(prog.name)).map(prog => (
            <motion.button
              type="button"
              aria-pressed={selectedProgramId === prog.id && !needsGuidance}
              key={prog.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setSelectedProgramId(prog.id); setNeedsGuidance(false); }}
              className={`text-left cursor-pointer rounded-2xl p-5 border-2 transition-all ${
                selectedProgramId === prog.id
                  ? "bg-teal-600/30 border-teal-400 shadow-lg shadow-teal-500/20"
                  : "bg-white/5 border-white/10 hover:border-white/30"
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-3xl">{LOCATION_FLAGS[prog.location] || "🌍"}</span>
                {selectedProgramId === prog.id && (
                  <CheckCircle className="w-5 h-5 text-teal-400" />
                )}
              </div>
              <div className="font-bold text-white text-sm mb-1">{nativeCopy(prog.name)}</div>
              <div className="text-white/60 text-xs mb-3">{nativeCopy(prog.description ?? "")}</div>
              {prog.location === "online" && selectedProgramId === prog.id && (
                <div className="mb-3 rounded-xl border border-cyan-300/30 bg-cyan-400/10 px-3 py-2">
                  <div className="text-xs font-black text-cyan-100">
                    {language === "es" ? "4 horas de aprendizaje en vivo cada día" : "4 hours of live learning every day"}
                  </div>
                  <div className="mt-1 text-sm font-black text-white">{nativeCopy("US$199 ")}<span className="text-xs font-semibold text-cyan-200">/ {language === "es" ? "mes" : "month"}</span></div>
                  <div className="mt-0.5 text-[11px] font-semibold text-cyan-100/80">{nativeCopy("≈ MX$3,400 / ")}{language === "es" ? "mes" : "month"}</div>
                  <div className="mt-1 text-[10px] text-white/45">{language === "es" ? "Equivalente aproximado; el cargo se realiza en USD." : "Approximate equivalent; tuition is charged in USD."}</div>
                </div>
              )}
              {prog.location === "merida" ? (
                <div className="text-teal-300 font-bold text-sm">
                  {language === "es" ? "Elige una opción de colegiatura arriba" : "Choose a tuition option above"}
                </div>
              ) : (
                selectedProgramId === prog.id ? <>
                  <div className="flex items-center gap-1 text-teal-300 font-black text-lg">
                    <DollarSign className="w-4 h-4" />
                    {CURRENCY_SYMBOLS[prog.currency]}{parseFloat(prog.baseTuition).toLocaleString()} {prog.currency}
                  </div>
                  <div className="mt-1 text-xs text-teal-100/80">{copy.tuitionNote}</div>
                </> : <div className="text-xs font-semibold text-white/45">{copy.priceLater}</div>
              )}
            </motion.button>
          ))}
          {/* Scholarship Preview */}
          {selectedProgram && <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-2xl p-5 mt-6">
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-5 h-5 text-amber-400" />
              <span className="text-amber-300 font-bold text-sm">{language === "es" ? "Consideración de beca" : "Scholarship consideration"}</span>
            </div>
            <p className="text-white/70 text-xs leading-relaxed">{copy.scholarshipNote}</p>
          </div>
          }
        </fieldset>

        {/* Application Form */}
        <div className={stage === 1 || applyMode === "staff" ? "lg:col-span-2" : "lg:col-span-3"}>
          {/* Mode Toggle: Student Enrollment vs Work With Us */}
          <div className="flex rounded-2xl overflow-hidden border border-white/10 mb-6 bg-white/5">
            <button
              type="button"
              onClick={() => setApplyMode("student")}
              className={`flex-1 flex items-center justify-center gap-2 py-4 font-bold text-sm transition-all ${
                applyMode === "student"
                  ? "bg-teal-600 text-white shadow-lg"
                  : "text-white/50 hover:text-white/80 hover:bg-white/5"
              }`}
            >
              <GraduationCap className="w-5 h-5" />
              {nativeCopy(" Student Enrollment ")}</button>
            <button
              type="button"
              onClick={() => setApplyMode("staff")}
              className={`flex-1 flex items-center justify-center gap-2 py-4 font-bold text-sm transition-all ${
                applyMode === "staff"
                  ? "bg-purple-600 text-white shadow-lg"
                  : "text-white/50 hover:text-white/80 hover:bg-white/5"
              }`}
            >
              <Briefcase className="w-5 h-5" />
              {nativeCopy(" Work With Us ")}</button>
          </div>

          {applyMode === "student" && <p className="mb-6 text-sm text-white/75">{language === "es" ? "¿Ya enviaste tu solicitud? " : "Already applied? "}<a className="inline-flex min-h-11 items-center text-teal-200 underline" href="/portal">{language === "es" ? "Consulta su estado" : "Check application status"}</a></p>}

          {/* Staff Application Form */}
          {applyMode === "staff" && (
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-white text-2xl font-black">{nativeCopy("Join Our Team")}</CardTitle>
                    <CardDescription className="text-white/60">
                      {nativeCopy(" Apply to work at Universal One International Academy ")}</CardDescription>
                  </div>
                </div>
                <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4 mt-2">
                  <p className="text-purple-200 text-sm leading-relaxed">
                    {nativeCopy(" We are always looking for passionate educators, coaches, and support staff who share our vision of transformative, STEAM-driven education. Submit your details and we will reach out about current and upcoming openings. ")}</p>
                </div>
              </CardHeader>
              <CardContent>
                {staffSubmitted ? (
                  <div className="text-center py-10">
                    <div className="text-7xl mb-4">🎉</div>
                    <h2 className="text-2xl font-black text-white mb-3">{nativeCopy("Application Received!")}</h2>
                    <p className="text-white/60 mb-4">{nativeCopy("Your reference ID is:")}</p>
                    <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-2xl font-black py-4 px-8 rounded-2xl mb-6 tracking-widest inline-block">
                      {staffAppId}
                    </div>
                    <p className="text-white/50 text-sm mb-8">{copy.responseNote}</p>
                    <Button
                      onClick={() => { setStaffSubmitted(false); setStaffForm({ fullName: "", email: "", phone: "", positionInterest: "", coverLetter: "" }); }}
                      variant="outline"
                      className="border-purple-400 text-purple-300 hover:bg-purple-500/10"
                    >
                      {nativeCopy(" Submit Another Application ")}</Button>
                  </div>
                ) : (
                  <form onSubmit={handleStaffSubmit} className="space-y-5">
                    {/* Full Name */}
                    <div>
                      <Label htmlFor="apply-staff-fullName" className="text-white/80 text-sm font-semibold mb-2 flex items-center gap-1">
                        <User className="w-4 h-4" /> {nativeCopy(" Full Name * ")}</Label>
                      <Input id="apply-staff-fullName" name="staff-fullName" autoComplete="name" maxLength={200}
                        value={staffForm.fullName}
                        onChange={e => setStaffForm(f => ({ ...f, fullName: e.target.value }))}
                        placeholder={nativeCopy("Your full name")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-purple-400"
                        required
                      />
                    </div>
                    {/* Email */}
                    <div>
                      <Label htmlFor="apply-staff-email" className="text-white/80 text-sm font-semibold mb-2 flex items-center gap-1">
                        {nativeCopy(" Email Address * ")}</Label>
                      <Input id="apply-staff-email" name="staff-email" autoComplete="email" maxLength={320}
                        type="email"
                        value={staffForm.email}
                        onChange={e => setStaffForm(f => ({ ...f, email: e.target.value }))}
                        placeholder="your@email.com"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-purple-400"
                        required
                      />
                    </div>
                    {/* Phone */}
                    <div>
                      <Label htmlFor="apply-staff-phone" className="text-white/80 text-sm font-semibold mb-2">{nativeCopy("Phone Number (optional)")}</Label>
                      <Input id="apply-staff-phone" name="staff-phone" autoComplete="tel" maxLength={50} type="tel"
                        value={staffForm.phone}
                        onChange={e => setStaffForm(f => ({ ...f, phone: e.target.value }))}
                        placeholder="+1 555 000 0000"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-purple-400"
                      />
                    </div>
                    {/* Position of Interest */}
                    <div>
                      <Label htmlFor="apply-staff-positionInterest" className="text-white/80 text-sm font-semibold mb-2 flex items-center gap-1">
                        <Briefcase className="w-4 h-4" /> {nativeCopy(" Position of Interest * ")}</Label>
                      <Select
                        value={staffForm.positionInterest}
                        onValueChange={v => setStaffForm(f => ({ ...f, positionInterest: v }))}
                      >
                        <SelectTrigger id="apply-staff-positionInterest" name="staff-positionInterest" className="bg-white/10 border-white/20 text-white focus:border-purple-400">
                          <SelectValue placeholder={nativeCopy("Select a role...")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Lead Learning Guide (AI & High-Performance Coach)">{nativeCopy("Lead Learning Guide (AI & High-Performance Coach)")}</SelectItem>
                          <SelectItem value="STEAM Educator">{nativeCopy("STEAM Educator")}</SelectItem>
                          <SelectItem value="Athletic Coach">{nativeCopy("Athletic Coach")}</SelectItem>
                          <SelectItem value="Language Teacher (Polyglot Program)">{nativeCopy("Language Teacher (Polyglot Program)")}</SelectItem>
                          <SelectItem value="Admissions Advisor">{nativeCopy("Admissions Advisor")}</SelectItem>
                          <SelectItem value="Campus Support Staff">{nativeCopy("Campus Support Staff")}</SelectItem>
                          <SelectItem value="Administrative / Operations">{nativeCopy("Administrative / Operations")}</SelectItem>
                          <SelectItem value="Other / General Interest">{nativeCopy("Other / General Interest")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {/* Unauthenticated CV uploads are retired; preserve the public job application. */}
                    <div className="rounded-xl border border-purple-400/20 bg-purple-500/5 p-4 text-sm text-white/70">
                      {language === "es"
                        ? "Puedes enviar tu solicitud sin adjuntar un CV. Nuestro equipo te indicará cómo compartirlo de forma segura si lo necesita. No incluyas documentos de identidad ni información médica en el mensaje."
                        : "You can submit your application without a CV. Our team will explain how to share it securely if needed. Do not include identity documents or medical information in your message."}
                    </div>
                    {/* Cover Letter */}
                    <div>
                      <Label htmlFor="apply-staff-coverLetter" className="text-white/80 text-sm font-semibold mb-2">{nativeCopy("Cover Letter / Message (optional)")}</Label>
                      <Textarea id="apply-staff-coverLetter" name="staff-coverLetter" autoComplete="off" maxLength={50000}
                        value={staffForm.coverLetter}
                        onChange={e => setStaffForm(f => ({ ...f, coverLetter: e.target.value }))}
                        placeholder={nativeCopy("Tell us about yourself, your experience, and why you want to join Universal One...")}
                        rows={5}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-purple-400 resize-none"
                      />
                    </div>
                        {/* Submit */}
                    <div className="pt-4 border-t border-white/10">
                      <Button
                        type="submit"
                        disabled={staffSubmitMutation.isPending}
                        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-black text-lg py-6 rounded-xl shadow-xl transition-all"
                      >
                        {staffSubmitMutation.isPending ? (
                          <span className="flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> {nativeCopy(" Submitting...")}</span>
                        ) : (
                          <span className="flex items-center gap-2"><Briefcase className="w-5 h-5" /> {nativeCopy(" Submit Staff Application ")}<ArrowRight className="w-5 h-5" /></span>
                        )}
                      </Button>
                      <p className="text-white/40 text-xs text-center mt-3">
                        {nativeCopy(" Your information is kept strictly confidential and only shared with our hiring team. ")}</p>
                    </div>
              </form>
                )}
              </CardContent>
            </Card>
          )}

          {/* Student Enrollment Form (existing) */}
          {applyMode === "student" && (
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-black">{nativeCopy("Student Interest Form")}</CardTitle>
              <CardDescription className="text-white/60">
                {nativeCopy(" Complete this form to begin your admissions journey. All fields marked * are required. ")}</CardDescription>
              {selectedProgram && !needsGuidance && (
                <div className="bg-teal-600/20 border border-teal-500/30 rounded-xl p-3 mt-2">
                  <div className="text-teal-300 text-sm font-semibold">
                    {LOCATION_FLAGS[selectedProgram.location]} {copy.selected}: {nativeCopy(selectedProgram.name)}
                    <span className="ml-2 text-teal-400 font-black">
                      {copy.tuition}: {CURRENCY_SYMBOLS[selectedProgram.currency]}{parseFloat(selectedProgram.baseTuition).toLocaleString()} {selectedProgram.currency}
                    </span>
                  </div>
                </div>
              )}
            </CardHeader>
            <CardContent>
              <ParentResourcesCard compact className="mb-7" />
              <div className="mb-7"><EnrollmentRequirements isSpanish={language === "es"} country={form.country} onCountryChange={country => setForm(f => ({ ...f, country }))} /></div>
              <form id="application-form" noValidate onSubmit={handleSubmit} className="space-y-6">

                <p id="apply-form-help" className="text-sm leading-6 text-white/80">{language === "es" ? "* Obligatorio. Los demás campos son opcionales. No incluyas documentos de identidad, datos médicos, domicilio completo ni archivos. Tus respuestas se conservan al volver o cambiar idioma, pero no se guardan al salir de esta página." : "* Required. Other fields are optional. Do not include identity documents, medical details, a full address, or files. Answers stay when you go back or change language, but are not saved when you leave this page."}</p>
                <h2 id="application-stage-heading" tabIndex={-1} className="text-xl font-black text-white outline-offset-4">{applicationStages[language][stage - 1]}</h2>
                <JourneyErrors prefix="apply" issues={issues} language={language} onSelect={field => editStage(applicationFieldStage(field), field)} />
                <fieldset hidden={stage !== 1} disabled={stage !== 1} className="min-w-0 space-y-5">
                  <legend className="sr-only">{applicationStages[language][0]}</legend>
                  <fieldset id="apply-programId" tabIndex={-1} aria-describedby={issues.some(i => i.field === "programId") ? "apply-programId-error" : "apply-path-help"}>
                    <legend className="font-bold text-white">{language === "es" ? "Ruta de programa *" : "Program pathway *"}</legend>
                    <p id="apply-path-help" className="mt-2 text-sm text-white/75">{language === "es" ? "Elige una de las rutas que se muestran o pide orientación. Las colegiaturas se revelan al seleccionar una opción." : "Choose one of the displayed pathways, or ask for guidance. Tuition is revealed when you select an option."}</p>
                    <p className="mt-2 text-teal-200">{needsGuidance ? (language === "es" ? "Necesito orientación" : "Help me choose") : selectedProgram ? nativeCopy(selectedProgram.name) : (language === "es" ? "Aún no seleccionas una ruta" : "No pathway selected yet")}</p>
                    <label className="mt-3 flex min-h-11 items-center gap-3 text-white"><input type="checkbox" checked={needsGuidance} onChange={event => setNeedsGuidance(event.target.checked)} className="size-5 accent-teal-600" />{language === "es" ? "No estoy seguro(a); necesito orientación" : "I’m not sure—help me choose"}</label>
                    {fieldError("programId")}
                  </fieldset>
                  <div><Label htmlFor="apply-campus" className="text-white">{language === "es" ? "Campus de interés (opcional)" : "Campus of interest (optional)"}</Label><select id="apply-campus" name="campus" value={plans.campus} onChange={e => setPlans(p => ({ ...p, campus: e.target.value }))} className="mt-2 min-h-11 w-full rounded-lg border border-white/30 bg-slate-800 p-3 text-white"><option value="">{language === "es" ? "Necesito orientación" : "Help me choose"}</option><option value="Mérida">Mérida</option><option value="Denver">Denver</option></select></div>
                  <div><Label htmlFor="apply-entryPeriod" className="text-white">{language === "es" ? "Periodo de ingreso previsto (opcional)" : "Intended entry period (optional)"}</Label><Input id="apply-entryPeriod" name="entryPeriod" maxLength={100} value={plans.entryPeriod} onChange={e => setPlans(p => ({ ...p, entryPeriod: e.target.value }))} className="mt-2 bg-white/10 text-white" /></div>
                  <div><Label htmlFor="apply-expectedGrade" className="text-white">{language === "es" ? "Grado esperado o rango de edad (opcional)" : "Expected grade or age band (optional)"}</Label><Input id="apply-expectedGrade" name="expectedGrade" maxLength={100} value={plans.expectedGrade} onChange={e => setPlans(p => ({ ...p, expectedGrade: e.target.value }))} className="mt-2 bg-white/10 text-white" /></div>
                </fieldset>
                <fieldset hidden={stage !== 2} disabled={stage !== 2} className="min-w-0 space-y-5">
                  <legend className="sr-only">{applicationStages[language][1]}</legend>
                  <fieldset><legend className="font-bold text-white">{language === "es" ? "Contacto preferido *" : "Preferred contact *"}</legend><div className="flex flex-wrap gap-4">{(["email", "phone"] as const).map(value => <label key={value} className="flex min-h-11 items-center gap-2 text-white"><input type="radio" name="contactPreference" value={value} checked={contactPreference === value} onChange={() => setContactPreference(value)} />{value === "email" ? (language === "es" ? "Correo electrónico" : "Email") : (language === "es" ? "Teléfono / WhatsApp" : "Phone / WhatsApp")}</label>)}</div></fieldset>
                  <p className="text-sm text-white/75">{language === "es" ? "Usaremos el idioma seleccionado en EN / Español para responderte." : "We will use the language selected in EN / Español for follow-up."}</p>
                {/* Parent Info */}
                <div>
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-teal-600 rounded-full flex items-center justify-center text-xs text-white font-black">2</span>
                    {nativeCopy(" Parent / Guardian Information ")}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <Label htmlFor="apply-parentName" className="text-white/80 text-sm mb-1 block">{nativeCopy("Full Name *")}</Label>
                      <Input {...fieldAccessibility("parentName")} autoComplete="section-parent name" maxLength={200}
                        value={form.parentName}
                        onChange={e => setForm(f => ({ ...f, parentName: e.target.value }))}
                        placeholder={nativeCopy("Parent or guardian full name")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        required
                      />{fieldError("parentName")}
                    </div>
                    <div>
                      <Label htmlFor="apply-parentEmail" className="text-white/80 text-sm mb-1 block">{nativeCopy("Email Address *")}</Label>
                      <Input {...fieldAccessibility("parentEmail")} autoComplete="section-parent email" maxLength={320}
                        type="email"
                        value={form.parentEmail}
                        onChange={e => setForm(f => ({ ...f, parentEmail: e.target.value }))}
                        placeholder="your@email.com"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        required
                      />{fieldError("parentEmail")}
                    </div>
                    <div hidden={contactPreference !== "phone"}>
                      <Label htmlFor="apply-parentPhone" className="text-white/80 text-sm mb-1 block">{language === "es" ? "Teléfono *" : "Phone number *"}</Label>
                      <Input {...fieldAccessibility("parentPhone")} autoComplete="section-parent tel" maxLength={50} type="tel" required={contactPreference === "phone"}
                        value={form.parentPhone}
                        onChange={e => setForm(f => ({ ...f, parentPhone: e.target.value }))}
                        placeholder="+1 (555) 000-0000"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      />{fieldError("parentPhone")}
                    </div>
                    <div>
                      <EnrollmentCountrySelect id="apply-country" value={form.country} dark language={language}
                        onChange={country => setForm(f => ({ ...f, country }))}
                        invalid={issues.some(issue => issue.field === "country")} describedBy="apply-country-help" />
                      <p id="apply-country-help" role="status" className="mt-2 text-sm leading-6 text-white/80">{enrollmentIdentityHelp(form.country, language)}</p>
                      {fieldError("country")}
                    </div>
                    <div>
                      <Label htmlFor="apply-inquiryType" className="text-white/80 text-sm mb-1 block">{journeyFieldNames.inquiryType[language]}</Label>
                      <Select value={form.inquiryType} onValueChange={v => setForm(f => ({ ...f, inquiryType: v }))}>
                        <SelectTrigger {...fieldAccessibility("inquiryType")} className="bg-white/10 border-white/20 text-white">
                          <SelectValue placeholder={nativeCopy("How did you hear about us?")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="website">{nativeCopy("Website")}</SelectItem>
                          <SelectItem value="social_media">{nativeCopy("Social Media")}</SelectItem>
                          <SelectItem value="sports_recruitment">{nativeCopy("Sports Recruitment")}</SelectItem>
                          <SelectItem value="scholarship_campaign">{nativeCopy("Scholarship Campaign")}</SelectItem>
                          <SelectItem value="referral">{nativeCopy("Referral from Parent/Student")}</SelectItem>
                          <SelectItem value="event">{nativeCopy("Event / Combine / Showcase")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                </fieldset>
                <fieldset hidden={stage !== 3} disabled={stage !== 3} className="min-w-0 space-y-5">
                  <legend className="sr-only">{applicationStages[language][2]}</legend>
                <p id="apply-age-help" className="text-sm leading-6 text-white/75">{language === "es" ? "La edad es opcional y solo ayuda a orientar la ubicación escolar. No pedimos fecha de nacimiento ni documentos en esta solicitud inicial." : "Age is optional and only helps guide placement. We do not ask for a birth date or documents in this initial application."}</p>
                {/* Student Info */}
                <div>
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-teal-600 rounded-full flex items-center justify-center text-xs text-white font-black">1</span>
                    {nativeCopy(" Student Information ")}{isReturning && <span className="text-white/40 text-xs font-normal">{nativeCopy("(confirm or update)")}</span>}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="apply-studentFirstName" className="text-white/80 text-sm mb-1 block">{nativeCopy("First Name *")}</Label>
                      <Input {...fieldAccessibility("studentFirstName")} autoComplete="section-student given-name" maxLength={100}
                        value={form.studentFirstName}
                        onChange={e => setForm(f => ({ ...f, studentFirstName: e.target.value }))}
                        placeholder={nativeCopy("Student's first name")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        required
                      />{fieldError("studentFirstName")}
                    </div>
                    <div>
                      <Label htmlFor="apply-studentLastName" className="text-white/80 text-sm mb-1 block">{nativeCopy("Last Name *")}</Label>
                      <Input {...fieldAccessibility("studentLastName")} autoComplete="section-student family-name" maxLength={100}
                        value={form.studentLastName}
                        onChange={e => setForm(f => ({ ...f, studentLastName: e.target.value }))}
                        placeholder={nativeCopy("Student's last name")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        required
                      />{fieldError("studentLastName")}
                    </div>
                    <div>
                      <Label htmlFor="apply-studentAge" className="text-white/80 text-sm mb-1 block">{journeyFieldNames.studentAge[language]}</Label>
                      <Input {...fieldAccessibility("studentAge")} autoComplete="off"
                        type="number"
                        min={3}
                        max={25}
                        step={1}
                        value={form.studentAge}
                        onChange={e => setForm(f => ({ ...f, studentAge: e.target.value }))}
                        placeholder={nativeCopy("Age")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      />{fieldError("studentAge")}
                    </div>
                    <div>
                      <Label htmlFor="apply-academicInterest" className="text-white/80 text-sm mb-1 block">{journeyFieldNames.academicInterest[language]}</Label>
                      <Select value={form.academicInterest} onValueChange={v => setForm(f => ({ ...f, academicInterest: v }))}>
                        <SelectTrigger {...fieldAccessibility("academicInterest")} className="bg-white/10 border-white/20 text-white">
                          <SelectValue placeholder={nativeCopy("Select interest")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="steam">{nativeCopy("STEAM / Science & Tech")}</SelectItem>
                          <SelectItem value="arts">{nativeCopy("Arts & Creative")}</SelectItem>
                          <SelectItem value="athletics">{nativeCopy("Athletics / Sports")}</SelectItem>
                          <SelectItem value="languages">{nativeCopy("Languages / Polyglot")}</SelectItem>
                          <SelectItem value="leadership">{nativeCopy("Leadership & Business")}</SelectItem>
                          <SelectItem value="general">{nativeCopy("General Education")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Returning Family Toggle */}
                <div className={`rounded-2xl overflow-hidden border-2 transition-all ${
                  isReturning ? "border-emerald-500/50 bg-emerald-500/5" : "border-white/10 bg-white/3"
                }`}>
                  <button
                    type="button"
                    aria-expanded={isReturning}
                    aria-controls="apply-returning-fields"
                    onClick={() => setIsReturning(!isReturning)}
                    className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                        isReturning ? "bg-emerald-500" : "bg-white/10"
                      }`}>
                        <RefreshCw className={`w-5 h-5 ${ isReturning ? "text-white" : "text-white/50" }`} />
                      </div>
                      <div className="text-left">
                        <div className={`font-bold text-sm ${ isReturning ? "text-emerald-300" : "text-white/80" }`}>
                          {nativeCopy(" Returning Family Re-Enrollment ")}</div>
                        <div className="text-white/40 text-xs mt-0.5">
                          {language === "es" ? "¿Ya están inscritos? Completa los nombres de tu familia y revisa la colegiatura del próximo año." : "Already enrolled? Enter your family names and review next year’s tuition."}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isReturning && <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">{nativeCopy("Active")}</Badge>}
                      {isReturning ? <ChevronUp className="w-4 h-4 text-white/50" /> : <ChevronDown className="w-4 h-4 text-white/50" />}
                    </div>
                  </button>

                  {isReturning && (
                    <div id="apply-returning-fields" className="px-5 pb-5 space-y-5 border-t border-emerald-500/20">
                      {/* Skip notice */}
                      <div className="mt-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <div className="text-emerald-300 font-bold text-sm mb-1">{nativeCopy("Welcome back!")}</div>
                            <p className="text-white/60 text-xs leading-relaxed">
                              {language === "es" ? "Escribe el nombre y apellido del estudiante, el nombre del padre o tutor y el correo electrónico. Admisiones revisará los datos de reinscripción de forma segura; este formulario no muestra datos privados de solicitudes anteriores." : "Enter the student’s first and last name, parent or guardian name, and email address. Admissions will securely review re-enrollment details; this form does not display private information from previous applications."}</p>
                          </div>
                        </div>
                      </div>

                      {/* Existing Student ID */}
                      <div>
                        <Label htmlFor="apply-existingStudentId" className="text-emerald-300 text-sm font-bold mb-1 block">{nativeCopy("Existing Student ID ")}<span className="text-white/40 font-normal">{nativeCopy("(optional)")}</span></Label>
                        <p className="text-white/40 text-xs mb-2">{nativeCopy("Found in your previous acceptance letter or enrollment confirmation email.")}</p>
                        <Input {...fieldAccessibility("existingStudentId")} autoComplete="off" maxLength={32}
                          value={existingStudentId}
                          onChange={e => setExistingStudentId(e.target.value.toUpperCase())}
                          placeholder={nativeCopy("e.g. UNI-XXXXX001")}
                          className="bg-white/10 border-emerald-500/30 text-white placeholder:text-white/30 font-mono tracking-wider"
                        />{fieldError("existingStudentId")}
                      </div>

                      {/* Years enrolled */}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <Label htmlFor="apply-enrollmentYear" className="text-emerald-300 text-sm font-bold mb-1 block">{nativeCopy("First Enrollment Year")}</Label>
                          <Input {...fieldAccessibility("enrollmentYear")} autoComplete="off"
                            type="number"
                            min={2010}
                            max={2100}
                            value={enrollmentYear}
                            onChange={e => setEnrollmentYear(e.target.value)}
                            placeholder={String(new Date().getFullYear() - 1)}
                            className="bg-white/10 border-emerald-500/30 text-white placeholder:text-white/30"
                          />{fieldError("enrollmentYear")}
                        </div>
                        <div>
                          <Label htmlFor="apply-yearsEnrolled" className="text-emerald-300 text-sm font-bold mb-1 block">{nativeCopy("Years with Us")}</Label>
                          <Select onValueChange={setYearsEnrolled} value={yearsEnrolled}>
                            <SelectTrigger {...fieldAccessibility("yearsEnrolled")} className="bg-white/10 border-emerald-500/30 text-white">
                              <SelectValue placeholder={nativeCopy("Select")} />
                            </SelectTrigger>
                            <SelectContent>
                              {[1,2,3,4,5,6,7,8,9,10].map(n => (
                                <SelectItem key={n} value={String(n)}>{n} {nativeCopy(n === 1 ? "year" : "years")}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Current tuition + currency */}
                      <div>
                        <Label htmlFor="apply-currentTuition" className="text-emerald-300 text-sm font-bold mb-1 block">{nativeCopy("Current Tuition Amount")}</Label>
                        <p className="text-white/40 text-xs mb-2">{nativeCopy("Enter what you are paying now. We will calculate your next year rate with the 6% annual adjustment.")}</p>
                        <div className="flex flex-wrap gap-3">
                          <Select onValueChange={setTuitionCurrency} value={tuitionCurrency}>
                            <SelectTrigger {...fieldAccessibility("tuitionCurrency")} aria-label={language === "es" ? "Moneda de colegiatura actual" : "Current tuition currency"} className="w-28 bg-white/10 border-emerald-500/30 text-white shrink-0">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="MXN">{nativeCopy("MX$ MXN")}</SelectItem>
                              <SelectItem value="USD">$ USD</SelectItem>
                              <SelectItem value="EUR">{nativeCopy("€ EUR")}</SelectItem>
                              <SelectItem value="GBP">{nativeCopy("£ GBP")}</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input {...fieldAccessibility("currentTuition")} autoComplete="off" maxLength={32}
                            type="text"
                            inputMode="numeric"
                            value={currentTuition}
                            onChange={e => setCurrentTuition(e.target.value.replace(/[^0-9.]/g, ""))}
                            placeholder={nativeCopy("e.g. 15000")}
                            className="flex-1 bg-white/10 border-emerald-500/30 text-white placeholder:text-white/30"
                          />{fieldError("currentTuition")}
                        </div>
                      </div>

                      {/* Live 6% calculator */}
                      {tuitionNum > 0 && (
                        <div className="bg-gradient-to-br from-teal-900/40 to-emerald-900/30 border border-teal-500/30 rounded-2xl p-5">
                          <div className="flex items-center gap-2 mb-4 relative">
                            <TrendingUp className="w-5 h-5 text-teal-400" />
                            <span className="text-teal-300 font-bold text-sm">{nativeCopy("Annual Tuition Projection (6% increase per year)")}</span>
                            <button
                              type="button"
                              onMouseEnter={() => setShowProjectionTooltip(true)}
                              onMouseLeave={() => setShowProjectionTooltip(false)}
                              onFocus={() => setShowProjectionTooltip(true)}
                              onBlur={() => setShowProjectionTooltip(false)}
                              className="ml-1 text-white/30 hover:text-teal-400 transition-colors"
                              aria-label={nativeCopy("Why 6%?")}
                            >
                              <Info className="w-4 h-4" />
                            </button>
                            {showProjectionTooltip && (
                              <div className="absolute left-0 top-7 z-20 w-72 bg-slate-800 border border-teal-500/30 rounded-xl p-3 shadow-2xl">
                                <div className="text-teal-300 font-bold text-xs mb-1">{nativeCopy("Why 6% per year?")}</div>
                                <p className="text-white/70 text-xs leading-relaxed">
                                  {nativeCopy(" The annual 6% adjustment covers ongoing ")}<strong className="text-white/90">{nativeCopy("facility upgrades")}</strong> {nativeCopy(" (campus improvements, equipment, technology), ")}<strong className="text-white/90">{nativeCopy("inflation")}</strong> {nativeCopy(" in operational costs, and continued investment in program quality. This rate is applied consistently across all families to maintain fairness and transparency. ")}</p>
                              </div>
                            )}
                          </div>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between py-2 border-b border-white/10">
                              <span className="text-white/60 text-sm">{nativeCopy("Current year (what you pay now)")}</span>
                              <span className="text-white font-bold">{currencySymbol[tuitionCurrency]}{tuitionNum.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                            </div>
                            {(() => {
                              const baseYear = enrollmentYear ? parseInt(enrollmentYear) : new Date().getFullYear();
                              const ny = baseYear + 1;
                              return (
                                <>
                                  <div className="flex items-center justify-between py-2 border-b border-teal-500/20 bg-teal-500/10 px-3 rounded-xl">
                                    <div>
                                      <span className="text-teal-300 font-bold text-sm">{nativeCopy("Next year (")}{ny}–{ny + 1})</span>
                                      <span className="ml-2 text-xs bg-teal-500/20 text-teal-400 border border-teal-500/30 px-1.5 py-0.5 rounded font-bold">+6%</span>
                                    </div>
                                    <span className="text-teal-300 font-black text-lg">{currencySymbol[tuitionCurrency]}{nextYearTuition.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                                  </div>
                                  <div className="flex items-center justify-between py-1.5 px-1">
                                    <span className="text-white/40 text-xs">{nativeCopy("Year after (")}{ny + 1}–{ny + 2})</span>
                                    <span className="text-white/60 text-sm font-semibold">{currencySymbol[tuitionCurrency]}{year2Tuition.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                                  </div>
                                  <div className="flex items-center justify-between py-1.5 px-1">
                                    <span className="text-white/40 text-xs">{nativeCopy("3 years from now (")}{ny + 2}–{ny + 3})</span>
                                    <span className="text-white/60 text-sm font-semibold">{currencySymbol[tuitionCurrency]}{year3Tuition.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                                  </div>
                                </>
                              );
                            })()}
                          </div>
                          <p className="text-white/30 text-xs mt-4 leading-relaxed">
                            {nativeCopy(" The 6% annual adjustment reflects cost-of-living increases and program enhancements. Your Admissions Advisor will confirm the exact figure for your program and location. ")}</p>
                        </div>
                      )}

                      {/* Multi-student family */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-emerald-300 text-sm font-bold">{nativeCopy("Additional Students in Your Family")}</h4>
                          <button
                            type="button"
                            onClick={addReturningStudent}
                            className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 rounded-lg transition-all"
                          >
                            <Plus className="w-3.5 h-3.5" /> {nativeCopy(" Add Student ")}</button>
                        </div>
                        <p className="text-white/40 text-xs mb-3">{nativeCopy("If you have more than one child re-enrolling, list each one below with their previous tuition so we can calculate their individual next-year rate.")}</p>
                        {returningStudents.length === 0 && (
                          <div className="text-white/25 text-xs text-center py-3 border border-dashed border-white/10 rounded-xl">{nativeCopy("No additional students added yet.")}</div>
                        )}
                        <div className="space-y-3">
                          {returningStudents.map((s, idx) => (
                            <div key={s.id} className="bg-white/5 border border-emerald-500/20 rounded-xl p-4">
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-emerald-300 text-xs font-bold">{nativeCopy("Student ")}{idx + 1}</span>
                                <button type="button" aria-label={language === "es" ? `Eliminar estudiante adicional ${idx + 1}` : `Remove additional student ${idx + 1}`} onClick={() => removeReturningStudent(s.id)} className="text-white/30 hover:text-red-400 transition-colors">
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="sm:col-span-1">
                                  <Label htmlFor={`apply-returning-name-${s.id}`} className="text-white/60 text-xs mb-1 block">{nativeCopy("Student Name")}</Label>
                                  <Input id={`apply-returning-name-${s.id}`} name="returning-name" autoComplete="section-returning name" maxLength={100}
                                    value={s.name}
                                    onChange={e => updateReturningStudent(s.id, "name", e.target.value)}
                                    placeholder={nativeCopy("Full name")}
                                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30 text-sm"
                                  />
                                </div>
                                <div>
                                  <Label htmlFor={`apply-returning-currency-${s.id}`} className="text-white/60 text-xs mb-1 block">{nativeCopy("Currency")}</Label>
                                  <Select value={s.currency} onValueChange={v => updateReturningStudent(s.id, "currency", v)}>
                                    <SelectTrigger id={`apply-returning-currency-${s.id}`} name="returning-currency" className="bg-white/10 border-white/20 text-white text-sm">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="MXN">{nativeCopy("MX$ MXN")}</SelectItem>
                                      <SelectItem value="USD">$ USD</SelectItem>
                                      <SelectItem value="EUR">{nativeCopy("€ EUR")}</SelectItem>
                                      <SelectItem value="GBP">{nativeCopy("£ GBP")}</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label htmlFor={`apply-returning-tuition-${s.id}`} className="text-white/60 text-xs mb-1 block">{nativeCopy("Previous Tuition")}</Label>
                                  <Input id={`apply-returning-tuition-${s.id}`} name="returning-tuition" autoComplete="off" maxLength={32}
                                    type="text"
                                    inputMode="numeric"
                                    value={s.previousTuition}
                                    onChange={e => updateReturningStudent(s.id, "previousTuition", e.target.value.replace(/[^0-9.]/g, ""))}
                                    placeholder={nativeCopy("e.g. 15000")}
                                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30 text-sm"
                                  />
                                </div>
                              </div>
                              {s.previousTuition && parseFloat(s.previousTuition) > 0 && (
                                <div className="mt-2 flex items-center gap-2 text-xs">
                                  <span className="text-white/40">{nativeCopy("Next year (+6%):")}</span>
                                  <span className="text-teal-300 font-bold">
                                    {currencySymbol[s.currency] || s.currency}{(parseFloat(s.previousTuition) * 1.06).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                  </span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Documents are accepted only by the existing verified enrollment workflow. */}
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                        <p className="text-emerald-100 text-sm mb-3">
                          {language === "es"
                            ? "Envía esta solicitud sin adjuntar documentos. Para cargar pasaportes, expedientes médicos y otros documentos, abre el proceso protegido de inscripción y verifica tu correo electrónico."
                            : "Submit this application without attachments. To upload passports, medical records, and other documents, open the protected enrollment workflow and verify your email address."}
                        </p>
                        <a href="/enrollment" className="inline-flex min-h-11 items-center rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-600">
                          {language === "es" ? "Abrir inscripción protegida" : "Open protected enrollment"}
                        </a>
                      </div>

                      {/* Scholarship Attendance Compliance */}
                      {(scholarshipRequest || (isReturning)) && (
                        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5">
                          <div className="flex items-start gap-3 mb-4">
                            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <div className="text-amber-300 font-bold text-sm">{nativeCopy("Scholarship Attendance Compliance")}</div>
                              <p className="text-white/60 text-xs mt-1 leading-relaxed">
                                {nativeCopy(" Our scholarship program requires consistent attendance. Families with more than 15 unexcused absences in the previous year may have their scholarship reviewed. ")}</p>
                            </div>
                          </div>
                          <fieldset><legend className="text-amber-300 text-sm font-bold">{language === "es" ? "¿Tu estudiante tuvo más de 15 faltas sin justificar el año pasado con beca? (opcional)" : "Did your student have more than 15 unexcused absences last year while on a scholarship? (optional)"}</legend>
                            <div className="mt-3 flex flex-wrap gap-3">{([false, true] as const).map(value => <label key={String(value)} className="flex min-h-11 items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-white"><input type="radio" name="scholarshipAttendanceViolation" value={String(value)} checked={scholarshipAttendanceViolation === value} onChange={() => setScholarshipAttendanceViolation(value)} />{value ? (language === "es" ? "Sí" : "Yes") : (language === "es" ? "No" : "No")}</label>)}</div>
                          </fieldset>
                          {scholarshipAttendanceViolation === true && (
                            <div className="mt-4">
                              <Label htmlFor="apply-attendanceViolationDetails" className="text-amber-300 text-sm font-bold mb-2 block">{nativeCopy("Please briefly explain the circumstances")}</Label>
                              <Textarea {...fieldAccessibility("attendanceViolationDetails")} autoComplete="off" maxLength={50000}
                                value={attendanceViolationDetails}
                                onChange={e => setAttendanceViolationDetails(e.target.value)}
                                placeholder={language === "es" ? "Explicación breve, sin datos médicos ni información sensible" : "Brief explanation, without medical details or sensitive information"}
                                className="bg-white/10 border-amber-500/30 text-white placeholder:text-white/30 min-h-[80px]"
                              />{fieldError("attendanceViolationDetails")}
                              <p className="text-amber-400/70 text-xs mt-2">
                                {nativeCopy(" Our scholarship committee will review this as part of your re-enrollment. Honest disclosure helps us find the best path forward for your family. ")}</p>
                            </div>
                          )}
                          {scholarshipAttendanceViolation === false && (
                            <p className="text-emerald-400/70 text-xs mt-3">{nativeCopy("Great — consistent attendance is one of the key factors in scholarship renewal.")}</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Message */}
                <div>
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-teal-600 rounded-full flex items-center justify-center text-xs text-white font-black">3</span>
                    {nativeCopy(" Tell Us About Your Scholar ")}</h3>
                  <Label htmlFor="apply-message" className="mb-2 block text-white">{journeyFieldNames.message[language]}</Label>
<Textarea {...fieldAccessibility("message")} autoComplete="off" maxLength={48000}
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    placeholder={nativeCopy("Share your child's goals, achievements, interests, and what excites them about Universal One...")}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40 min-h-[120px]"
                  />{fieldError("message")}
                  <div className="mt-4 p-4 bg-white/5 border border-white/10 rounded-xl">
                    <Label htmlFor="apply-referralName" className="text-white/80 text-sm font-semibold mb-1 block flex items-center gap-2">
                      <span>🤝</span> {nativeCopy(" Were you referred by someone? ")}</Label>
                    <p className="text-white/40 text-xs mb-2">{nativeCopy("If a current family, staff member, or community partner referred you, please list their name below.")}</p>
                    <Input {...fieldAccessibility("referralName")} autoComplete="off" maxLength={200}
                      value={form.referralName}
                      onChange={e => setForm(f => ({ ...f, referralName: e.target.value }))}
                      placeholder={nativeCopy("e.g. The García Family, Coach Martínez, Dr. López...")}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                    />{fieldError("referralName")}
                  </div>
                </div>

                {/* Section 4: Scholarship Consideration */}
                <div className="border border-amber-500/30 rounded-2xl overflow-hidden">
                  {/* Header toggle */}
                  <button
                    type="button"
                    aria-expanded={scholarshipRequest}
                    aria-controls="apply-scholarship-fields"
                    onClick={() => setScholarshipRequest(!scholarshipRequest)}
                    className={`w-full flex items-center justify-between p-5 transition-all ${
                      scholarshipRequest
                        ? "bg-amber-500/20 border-b border-amber-500/30"
                        : "bg-amber-500/10 hover:bg-amber-500/15"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center text-xs text-white font-black">4</span>
                      <div className="text-left">
                        <div className="text-amber-300 font-bold text-sm">{nativeCopy("Apply for a Scholarship")}</div>
                        <div className="text-white/50 text-xs mt-0.5">{nativeCopy("Optional — for families requesting financial consideration")}</div>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                      scholarshipRequest ? "bg-amber-500 border-amber-500" : "border-white/30"
                    }`}>
                      {scholarshipRequest && <span className="text-white text-xs font-black">✓</span>}
                    </div>
                  </button>

                  {/* Expanded scholarship fields */}
                  {scholarshipRequest && (
                    <div id="apply-scholarship-fields" className="p-5 space-y-5 bg-amber-500/5">
                      <p className="text-white/60 text-xs leading-relaxed">
                        {nativeCopy(" Scholarships are awarded based on a holistic review of each application — including grades, communication, extracurricular involvement, and financial need. Every applicant who qualifies will be considered. ")}</p>

                      {/* Monthly budget */}
                      <div>
                        <Label htmlFor="apply-monthlyBudget" className="text-amber-300 text-sm font-bold mb-2 block">
                          {nativeCopy(" What can your family afford to invest monthly? * ")}</Label>
                        <p className="text-white/50 text-xs mb-2">
                          {copy.scholarshipNote}</p>
                        <Select value={monthlyBudget} onValueChange={setMonthlyBudget}>
                          <SelectTrigger {...fieldAccessibility("monthlyBudget")} className="bg-white/10 border-amber-500/30 text-white">
                            <SelectValue placeholder={nativeCopy("Select a monthly range")} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="under_3000_mxn">{nativeCopy("Under MX$3,000 / month")}</SelectItem>
                            <SelectItem value="3000_5000_mxn">{nativeCopy("MX$3,000 – MX$5,000 / month")}</SelectItem>
                            <SelectItem value="5000_8000_mxn">{nativeCopy("MX$5,000 – MX$8,000 / month")}</SelectItem>
                            <SelectItem value="8000_12000_mxn">{nativeCopy("MX$8,000 – MX$12,000 / month")}</SelectItem>
                            <SelectItem value="12000_15000_mxn">{nativeCopy("MX$12,000 – MX$15,000 / month (full tuition)")}</SelectItem>
                            <SelectItem value="under_500_usd">{nativeCopy("Under $500 USD / month")}</SelectItem>
                            <SelectItem value="500_1000_usd">{nativeCopy("$500 – $1,000 USD / month")}</SelectItem>
                            <SelectItem value="1000_1500_usd">{nativeCopy("$1,000 – $1,500 USD / month (full tuition)")}</SelectItem>
                          </SelectContent>
                        </Select>{fieldError("monthlyBudget")}
                      </div>

                      {/* Grades description */}
                      <div>
                        <Label htmlFor="apply-gradesDescription" className="text-amber-300 text-sm font-bold mb-2 block">
                          {nativeCopy(" Student's Academic Standing ")}</Label>
                        <Select value={gradesDescription} onValueChange={setGradesDescription}>
                          <SelectTrigger {...fieldAccessibility("gradesDescription")} className="bg-white/10 border-amber-500/30 text-white">
                            <SelectValue placeholder={nativeCopy("Select grade level")} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="excellent">{nativeCopy("Excellent — top of class / honor roll")}</SelectItem>
                            <SelectItem value="above_average">{nativeCopy("Above average — consistent good grades")}</SelectItem>
                            <SelectItem value="average">{nativeCopy("Average — meets grade-level expectations")}</SelectItem>
                            <SelectItem value="improving">{nativeCopy("Improving — showing strong growth")}</SelectItem>
                            <SelectItem value="early_years">{nativeCopy("Early years — too young for formal grades")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Extracurriculars */}
                      <div>
                        <Label htmlFor="apply-extracurriculars" className="text-amber-300 text-sm font-bold mb-2 block">
                          {nativeCopy(" Extracurricular Activities & Talents ")}</Label>
                        <Textarea {...fieldAccessibility("extracurriculars")} autoComplete="off" maxLength={50000}
                          value={extracurriculars}
                          onChange={e => setExtracurriculars(e.target.value)}
                          placeholder={nativeCopy("Sports, music, art, community service, leadership roles, competitions, languages spoken...")}
                          className="bg-white/10 border-amber-500/30 text-white placeholder:text-white/40 min-h-[80px]"
                        />{fieldError("extracurriculars")}
                      </div>

                      {/* Scholarship essay */}
                      <div>
                        <Label htmlFor="apply-scholarshipEssay" className="text-amber-300 text-sm font-bold mb-2 block">
                          {nativeCopy(" Why does your child deserve this scholarship? ")}<span className="text-white/40 font-normal">{nativeCopy("(Scholarship Essay)")}</span>
                        </Label>
                        <p className="text-white/50 text-xs mb-2">
                          {nativeCopy(" Tell us about your child's character, dreams, and why Universal One is the right environment for them. This is your family's voice — write from the heart. ")}</p>
                        <Textarea {...fieldAccessibility("scholarshipEssay")} autoComplete="off" maxLength={50000}
                          value={scholarshipEssay}
                          onChange={e => setScholarshipEssay(e.target.value)}
                          placeholder={nativeCopy("My child has always shown a passion for learning... They have overcome challenges such as... Their dream is to...")}
                          className="bg-white/10 border-amber-500/30 text-white placeholder:text-white/40 min-h-[140px]"
                        />{fieldError("scholarshipEssay")}
                      </div>

                      <div className="bg-teal-500/10 border border-teal-500/20 rounded-xl p-4">
                        <p className="text-teal-300 text-xs leading-relaxed">
                          <strong>{nativeCopy("Our Promise:")}</strong> {copy.scholarshipNote}</p>
                      </div>
                    </div>
                  )}
                </div>

                </fieldset>
                {stage === 4 && <section className="space-y-5 text-white" aria-labelledby="apply-review-heading">
                  <h3 id="apply-review-heading" className="font-bold">{language === "es" ? "Revisa tus respuestas" : "Review your answers"}</h3>
                  {([1, 2, 3] as const).map(section => <div key={section} className="rounded-xl border border-white/20 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-bold">{applicationStages[language][section - 1]}</h4><Button type="button" variant="outline" onClick={() => editStage(section)} className="min-h-11 border-teal-300 bg-transparent text-teal-100">{language === "es" ? "Editar" : "Edit"} {applicationStages[language][section - 1]}</Button></div>
                    <dl className="mt-3 space-y-3 break-words text-sm">{Object.entries(form).filter(([key]) => applicationFieldStage(key) === section).map(([key, value]) => <div key={key}><dt className="font-semibold text-white/70">{journeyFieldNames[key]?.[language] ?? key}</dt><dd className="mt-1 whitespace-pre-wrap">{value ? applicationAnswerLabel(key, value, language) : (language === "es" ? "No proporcionado" : "Not provided")}</dd></div>)}</dl>
                    {section === 1 && <dl className="mt-3 space-y-3 text-sm"><div><dt>{language === "es" ? "Ruta" : "Pathway"}</dt><dd>{needsGuidance ? (language === "es" ? "Necesito orientación" : "Help me choose") : nativeCopy(selectedProgram?.name ?? "")}</dd></div>{Object.entries(plans).map(([key, value]) => <div key={key}><dt>{({ campus: language === "es" ? "Campus" : "Campus", entryPeriod: language === "es" ? "Periodo previsto" : "Intended entry period", expectedGrade: language === "es" ? "Grado / rango de edad" : "Grade / age band" })[key as keyof typeof plans]}</dt><dd>{value || (language === "es" ? "No proporcionado" : "Not provided")}</dd></div>)}</dl>}
                    {section === 2 && <p className="mt-3 text-sm">{language === "es" ? "Contacto preferido" : "Preferred contact"}: {contactPreference === "phone" ? (language === "es" ? "Teléfono / WhatsApp" : "Phone / WhatsApp") : (language === "es" ? "Correo electrónico" : "Email")} · {language === "es" ? "Idioma" : "Language"}: {language === "es" ? "Español" : "English"}</p>}
                    {section === 3 && <div className="mt-3 space-y-3 text-sm">
                      <p>{language === "es" ? "Reinscripción" : "Returning family"}: {isReturning ? (language === "es" ? "Sí" : "Yes") : (language === "es" ? "No" : "No")}</p>
                      {isReturning && <><dl className="space-y-2">{[[language === "es" ? "ID existente" : "Existing student ID", existingStudentId], [language === "es" ? "Primera inscripción" : "First enrollment year", enrollmentYear], [language === "es" ? "Años inscritos" : "Years enrolled", yearsEnrolled], [language === "es" ? "Colegiatura actual" : "Current tuition", `${currentTuition} ${tuitionCurrency}`]].map(([label, value]) => <div key={label}><dt className="text-white/70">{label}</dt><dd>{value || "—"}</dd></div>)}</dl><ul>{returningStudents.map(student => <li key={student.id} className="mt-2">{student.name || "—"} · {student.previousTuition || "—"} {student.currency}</li>)}</ul><p>{language === "es" ? "Asistencia: " : "Attendance: "}{scholarshipAttendanceViolation === null ? "—" : scholarshipAttendanceViolation ? (language === "es" ? "Ausencias indicadas" : "Absences reported") : (language === "es" ? "Asistencia constante" : "Consistent attendance")}</p>{scholarshipAttendanceViolation && <p className="whitespace-pre-wrap">{attendanceViolationDetails || "—"}</p>}</>}
                      <p>{language === "es" ? "Consideración de beca" : "Scholarship consideration"}: {scholarshipRequest ? (language === "es" ? "Solicitada" : "Requested") : (language === "es" ? "No solicitada" : "Not requested")}</p>
                      {scholarshipRequest && <dl className="space-y-2">{[[language === "es" ? "Presupuesto mensual" : "Monthly budget", scholarshipBudgetLabel(monthlyBudget, language)], [language === "es" ? "Situación académica" : "Academic standing", academicStandingLabel(gradesDescription, language)], [language === "es" ? "Actividades" : "Activities", extracurriculars], [language === "es" ? "Ensayo" : "Essay", scholarshipEssay]].map(([label, value]) => <div key={label}><dt className="text-white/70">{label}</dt><dd className="whitespace-pre-wrap">{value || "—"}</dd></div>)}</dl>}
                    </div>}
                  </div>)}
                  <p className="text-sm leading-6 text-white/80">{copy.responseNote} {language === "es" ? "Enviar no confirma admisión, inscripción, beca ni cargos. No se requiere visita previa. No se realizará ningún pago en línea." : "Sending does not confirm admission, enrollment, a scholarship, or charges. No prior visit is required. No online payment will be taken."}</p>
                  <label className="flex min-h-11 items-start gap-3 rounded-xl border border-white/20 p-4"><input id="apply-acknowledged" name="acknowledged" type="checkbox" checked={acknowledged} onChange={e => setAcknowledged(e.target.checked)} aria-invalid={issues.some(i => i.field === "acknowledged") || undefined} aria-describedby={issues.some(i => i.field === "acknowledged") ? "apply-acknowledged-error" : undefined} className="mt-1 size-5 shrink-0" /><span>{language === "es" ? "* Revisé los datos y autorizo a Admisiones a contactarme sobre esta solicitud. Esto no es consentimiento de publicidad." : "* I reviewed the details and authorize Admissions to contact me about this application. This is not marketing consent."}</span></label>
                  {fieldError("acknowledged")}
                  <a href="/privacy" className="inline-flex min-h-11 items-center text-teal-200 underline">{language === "es" ? "Aviso de privacidad" : "Privacy policy"}</a>
                </section>}
                <div className="flex flex-col-reverse gap-3 border-t border-white/20 pt-5 sm:flex-row">
                  {stage > 1 && <Button type="button" disabled={submitMutation.isPending} variant="outline" className="min-h-11 border-teal-300 bg-transparent text-teal-100" onClick={() => { setIssues([]); editStage((stage - 1) as ApplicationStage); }}>{language === "es" ? "Atrás" : "Back"}</Button>}
                  <Button type={stage === 4 ? "submit" : "button"} onClick={stage === 4 ? undefined : advanceStage} disabled={submitMutation.isPending} className="min-h-11 h-auto flex-1 whitespace-normal bg-teal-600 px-5 py-3 text-white hover:bg-teal-700">{submitMutation.isPending ? (language === "es" ? "Enviando…" : "Sending…") : stage === 4 ? (language === "es" ? "Enviar solicitud a Admisiones" : "Send application to Admissions") : (language === "es" ? "Continuar" : "Continue")}<ArrowRight aria-hidden="true" /></Button>
                </div>
              </form>
            </CardContent>
          </Card>
          )} {/* end applyMode === "student" */}
        </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
