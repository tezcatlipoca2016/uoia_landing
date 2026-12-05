import { useNativeStaticCopy } from "@/lib/nativeStaticCopy";
import Footer from "@/components/Footer";
import { useState } from "react";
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
import { ArrowRight, Globe, Award, CheckCircle, MapPin, DollarSign, CreditCard, Loader2, RefreshCw, TrendingUp, ChevronDown, ChevronUp, Plus, Trash2, Upload, Info, AlertTriangle, X, Briefcase, GraduationCap, FileText, User } from "lucide-react";
import { useState as useLocalState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import ParentResourcesCard from "@/components/ParentResourcesCard";
import EnrollmentRequirements from "@/components/EnrollmentRequirements";

const STRIPE_PROGRAMS = [
  { id: "early-years-residency", name: "Early Years Residency (Ages 3–6)", type: "residency" },
  { id: "primary-residency", name: "Primary Residency (Ages 7–11)", type: "residency" },
  { id: "secondary-residency", name: "Secondary Residency (Ages 12–18)", type: "residency" },
  { id: "merida-program", name: "Mérida Campus Program", type: "merida" },
  { id: "athletic-gap-year", name: "Athletic Gap Year Program", type: "residency" },
];

const CURRENCY_OPTIONS = [
  { value: "usd", label: "USD — $1,500", flag: "🇺🇸" },
];

const MERIDA_CURRENCY = { value: "mxn", label: "MXN — $15,000/mo", flag: "🇲🇽" };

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
    step: "Step 1 of 2 · Choose a pathway",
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
    step: "Paso 1 de 2 · Elige una ruta",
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

function AssessmentFeeCard({ leadId, parentEmail, parentName, studentName, compact = false }: {
  leadId: string;
  parentEmail: string;
  parentName: string;
  studentName: string;
  compact?: boolean;
}) {
  const nativeCopy = useNativeStaticCopy();
  const [loading, setLoading] = useState(false);
  const assessmentMutation = trpc.payment.createAssessmentFeeCheckout.useMutation({
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.open(data.checkoutUrl, "_blank");
        toast.success(nativeCopy("Redirecting to secure payment..."));
      }
      setLoading(false);
    },
    onError: () => {
      toast.error(nativeCopy("Could not start checkout. Please try again."));
      setLoading(false);
    },
  });

  const handleAssessmentPayment = () => {
    setLoading(true);
    assessmentMutation.mutate({
      leadId,
      customerEmail: parentEmail,
      customerName: parentName,
      studentName,
      origin: window.location.origin,
    });
  };

  if (compact) {
    return (
      <>
        <Button
          onClick={handleAssessmentPayment}
          disabled={loading}
          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black py-3 text-base rounded-xl shadow-lg"
        >
          {loading ? (
            <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> {nativeCopy(" Processing...")}</>
          ) : (
            <><CreditCard className="w-5 h-5 mr-2" /> {nativeCopy(" Pay $99 & Start Application")}</>
          )}
        </Button>
        <p className="text-xs text-gray-400 text-center mt-2">{nativeCopy("🔒 Secured by Stripe")}</p>
      </>
    );
  }

  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-8 shadow-lg border-2 border-amber-300 mb-8 text-left">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-2xl">📋</span>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-xl font-black text-gray-900">{nativeCopy("Application & Assessment Fee")}</h3>
            <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{nativeCopy("REQUIRED")}</span>
          </div>
          <p className="text-gray-600 text-sm">{nativeCopy("2026–2027 School Year Registration")}</p>
        </div>
        <div className="ml-auto text-right">
          <div className="text-3xl font-black text-amber-600">$99</div>
          <div className="text-xs text-gray-500">{nativeCopy("USD · one-time")}</div>
        </div>
      </div>

      <p className="text-gray-700 text-sm mb-5 leading-relaxed">
        {nativeCopy(" Once your application is received, each student wishing to attend Universal One International Academy must complete a personalized assessment. Your assessment session will be ")}<strong>{nativeCopy("scheduled by our team after payment")}</strong>.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        {[
          { icon: "🔢", label: "Mathematics" },
          { icon: "📖", label: "Reading (English)" },
          { icon: "📚", label: "Reading (Spanish)" },
          { icon: "⌨️", label: "Typing Skills" },
          { icon: "🎨", label: "Art Piece" },
          { icon: "✍️", label: "Writing Sample" },
        ].map(item => (
          <div key={nativeCopy(item.label)} className="flex items-center gap-2 bg-white rounded-xl p-3 border border-amber-200">
            <span className="text-xl">{item.icon}</span>
            <span className="text-xs font-semibold text-gray-700">{nativeCopy(item.label)}</span>
          </div>
        ))}
      </div>

      <div className="bg-amber-100 border border-amber-200 rounded-xl p-4 mb-5">
        <p className="text-amber-800 text-xs leading-relaxed">
          <strong>{nativeCopy("What happens next:")}</strong> {nativeCopy(" After payment, our Admissions team will contact you within 24–48 hours to schedule your child's assessment at a time that works for your family. The assessment is friendly, age-appropriate, and designed to help us place your child in the right learning track. ")}</p>
      </div>

      <Button
        onClick={handleAssessmentPayment}
        disabled={loading}
        className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black py-4 text-lg rounded-xl shadow-lg"
      >
        {loading ? (
          <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> {nativeCopy(" Processing...")}</>
        ) : (
          <><CreditCard className="w-5 h-5 mr-2" /> {nativeCopy(" Pay $99 Assessment Fee & Register for 2026–2027")}</>
        )}
      </Button>
      <p className="text-xs text-gray-400 text-center mt-3">
        {nativeCopy(" 🔒 Secured by Stripe · Lead ID: ")}<strong>{leadId}</strong>
      </p>
    </div>
  );
}

export default function Apply() {
  const nativeCopy = useNativeStaticCopy();
  const { language } = useLanguage();
  const copy = ADMISSIONS_COPY[language];
  const [submitted, setSubmitted] = useState(false);
  const [leadId, setLeadId] = useState("");
  const [selectedProgramId, setSelectedProgramId] = useState<number | undefined>();
  const [paymentProgramId, setPaymentProgramId] = useLocalState("early-years-residency");
  const [paymentCurrency, setPaymentCurrency] = useLocalState("usd");
  const [paymentLoading, setPaymentLoading] = useLocalState(false);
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
  // Document uploads
  const [uploadedDocs, setUploadedDocs] = useState<Array<{ key: string; url: string; label: string; fileName: string }>>([]);
  const [docUploading, setDocUploading] = useState(false);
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
  const [staffCvKey, setStaffCvKey] = useState("");
  const [staffCvUrl, setStaffCvUrl] = useState("");
  const [staffCvFileName, setStaffCvFileName] = useState("");
  const [staffCvUploading, setStaffCvUploading] = useState(false);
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

  const handleStaffCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 16 * 1024 * 1024) { toast.error(nativeCopy("File must be under 16 MB.")); return; }
    setStaffCvUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("label", "CV");
      const res = await fetch("/api/upload-returning-doc", { method: "POST", body: formData, credentials: "include" });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json() as { key: string; url: string; label: string };
      setStaffCvKey(data.key);
      setStaffCvUrl(data.url);
      setStaffCvFileName(file.name);
      toast.success(`${file.name} uploaded successfully.`);
    } catch {
      toast.error(nativeCopy("Upload failed. Please try again."));
    } finally {
      setStaffCvUploading(false);
      e.target.value = "";
    }
  };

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
      cvKey: staffCvKey || undefined,
      cvUrl: staffCvUrl || undefined,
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

  // Document upload handler
  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 16 * 1024 * 1024) { toast.error(nativeCopy("File must be under 16 MB.")); return; }
    setDocUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("label", file.name.includes("passport") || file.name.includes("Passport") ? "Passport" : "Medical Record");
      const res = await fetch("/api/upload-returning-doc", { method: "POST", body: formData, credentials: "include" });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json() as { key: string; url: string; label: string };
      setUploadedDocs(prev => [...prev, { ...data, fileName: file.name }]);
      toast.success(`${file.name} uploaded successfully.`);
    } catch {
      toast.error(nativeCopy("Upload failed. Please try again."));
    } finally {
      setDocUploading(false);
      e.target.value = "";
    }
  };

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
  const checkoutMutation = trpc.payment.createCheckout.useMutation({
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        toast.success(nativeCopy("Redirecting to secure payment..."));
        window.open(data.checkoutUrl, "_blank");
      }
      setPaymentLoading(false);
    },
    onError: (err) => {
      toast.error(err.message || nativeCopy("Payment setup failed. Please try again."));
      setPaymentLoading(false);
    },
  });

  const handlePayment = () => {
    const prog = STRIPE_PROGRAMS.find(p => p.id === paymentProgramId);
    const isMerida = prog?.type === "merida";
    const currency = isMerida ? "mxn" : paymentCurrency;
    setPaymentLoading(true);
    checkoutMutation.mutate({
      programId: paymentProgramId,
      currency: currency as "usd" | "eur" | "gbp" | "mxn",
      leadId,
      customerEmail: form.parentEmail,
      customerName: form.parentName,
      origin: window.location.origin,
    });
  };

  const submitMutation = trpc.admissions.submit.useMutation({
    onSuccess: (data) => {
      setLeadId(data.leadId);
      setForm(current => ({ ...current, parentName: data.parentName, studentLastName: data.studentLastName }));
      setSubmitted(true);
      toast.success(nativeCopy("Application submitted! You will hear from us within 24 hours."));
    },
    onError: (error) => {
      console.error("[Admissions] Enrollment form submission failed:", error);
      const isValidationError = error.data?.code === "BAD_REQUEST";
      const isReturningMatchError = error.message.includes("could not match this returning family");
      toast.error(isValidationError
        ? (isReturningMatchError
          ? (language === "es" ? "No encontramos el registro. Agrega el nombre del padre o tutor y el apellido del estudiante." : "We could not find the record. Please add the parent or guardian name and the student's last name.")
          : (language === "es" ? "Revisa el correo y los campos obligatorios antes de enviar." : "Please check the email address and required fields, then try again."))
        : (language === "es" ? "No pudimos guardar la solicitud en este momento. Inténtalo de nuevo o contacta a Admisiones." : "We could not save the application right now. Please try again or contact Admissions."),
      );
    },
  });

  const selectedProgram = programsList?.find(p => p.id === selectedProgramId);
  const meridaProgram = programsList?.find(p => p.location === "merida");
  const selectMeridaPathway = () => {
    if (meridaProgram) setSelectedProgramId(meridaProgram.id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProgramId) {
      toast.error(language === "es" ? "Elige primero una ruta de programa." : "Please choose a program pathway first.");
      return;
    }
    const studentFirstName = form.studentFirstName.trim();
    const studentLastName = form.studentLastName.trim();
    const parentName = form.parentName.trim();
    const parentEmail = form.parentEmail.trim();
    const studentAge = form.studentAge.trim();
    // Returning families only need parent email + student first name to re-enroll
    if (isReturning) {
      if (!parentEmail) {
        toast.error(nativeCopy("Please provide your parent / guardian email so we can match your record."));
        return;
      }
      if (!studentFirstName) {
        toast.error(nativeCopy("Please provide your student's first name to confirm the re-enrollment."));
        return;
      }
    } else {
      if (!studentFirstName || !studentLastName || !parentName || !parentEmail) {
        toast.error(language === "es" ? "Completa el nombre del estudiante, el nombre del padre o tutor y el correo electrónico." : "Please complete the student's name, parent or guardian name, and email address.");
        return;
      }
    }
    if (studentAge && (!Number.isInteger(Number(studentAge)) || Number(studentAge) < 3 || Number(studentAge) > 25)) {
      toast.error(language === "es" ? "Ingresa una edad válida entre 3 y 25 años." : "Please enter a whole-number age between 3 and 25.");
      return;
    }
    if (scholarshipRequest && !monthlyBudget) {
      toast.error(nativeCopy("Please select your monthly budget range to apply for a scholarship."));
      return;
    }
    submitMutation.mutate({
      ...form,
      studentFirstName,
      studentLastName: studentLastName || undefined,
      parentName: parentName || undefined,
      parentEmail,
      parentPhone: form.parentPhone.trim() || undefined,
      country: form.country.trim() || undefined,
      academicInterest: form.academicInterest || undefined,
      inquiryType: form.inquiryType || undefined,
      message: form.message.trim() || undefined,
      referralName: form.referralName.trim() || undefined,
      preferredLanguage: language,
      studentAge: studentAge ? Number(studentAge) : undefined,
      programId: selectedProgramId,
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
      returningDocumentKeys: isReturning && uploadedDocs.length > 0
        ? JSON.stringify(uploadedDocs.map(d => ({ key: d.key, url: d.url, label: d.label })))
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
          <p className="text-gray-600 mb-10 text-lg">
            {nativeCopy(" Save this ID to track your application status. Our Admissions Advisor will contact you within ")}<strong>{nativeCopy("24 hours")}</strong> {nativeCopy(" to schedule your interview. ")}</p>

          <div className="notranslate mb-8 rounded-2xl border border-emerald-200 bg-white p-6 text-left shadow-sm" translate="no" lang={language}>
            <h2 className="text-xl font-black text-slate-950">{language === "es" ? "Siguiente paso: completar tu expediente" : "Next: complete your enrollment file"}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{language === "es" ? "Verifica el correo de tu solicitud, sube cada documento obligatorio y envía tu expediente completo para revisión de Admisiones. Puedes guardar tus avances y continuar después." : "Verify the email on your inquiry, upload each required document, and submit your complete file for Admissions review. You can save your progress and return later."}</p>
            <a href={`/enrollment?leadId=${encodeURIComponent(leadId)}`} className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900">{language === "es" ? "Subir documentos y completar inscripción" : "Upload documents & complete enrollment"}</a>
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

          <div className="mb-8 text-left"><EnrollmentRequirements isSpanish={language === "es"} /></div>

          {/* Two-Path Choice: Pay to Start OR Schedule a Visit */}
          <div className="mb-8">
            <h2 className="text-2xl font-black text-gray-900 mb-2">{nativeCopy("Choose Your Next Step")}</h2>
            <p className="text-gray-500 text-sm mb-6">{nativeCopy("You can start the application process now or visit our campus first — either way, we're excited to meet you.")}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {/* Path 1: Pay & Start */}
              <div className="relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-xs font-black px-3 py-1 rounded-full z-10">{nativeCopy("RECOMMENDED")}</div>
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-400 rounded-2xl p-6 h-full flex flex-col">
                  <div className="text-3xl mb-3">📋</div>
                  <h3 className="text-lg font-black text-gray-900 mb-1">{nativeCopy("Start the Application")}</h3>
                  <p className="text-xs text-gray-500 mb-4 flex-1">{nativeCopy("Pay the $99 Application & Assessment Fee to officially begin. Your child's assessment will be scheduled within 24–48 hours.")}</p>
                  <div className="text-2xl font-black text-amber-600 mb-4">$99 USD</div>
                  <div className="space-y-1 mb-5">
                    {["Math · Reading EN/ES", "Typing · Art · Writing", "Personalized placement", "2026–2027 registration"].map(f => (
                      <div key={f} className="flex items-center gap-2 text-xs text-gray-600">
                        <span className="text-amber-500 font-bold">✓</span> {f}
                      </div>
                    ))}
                  </div>
                  <AssessmentFeeCard leadId={leadId} parentEmail={form.parentEmail} parentName={form.parentName} studentName={`${form.studentFirstName} ${form.studentLastName}`} compact />
                </div>
              </div>

              {/* Path 2: Schedule a Visit */}
              <div className="bg-gradient-to-br from-teal-50 to-emerald-50 border-2 border-teal-300 rounded-2xl p-6 flex flex-col">
                <div className="text-3xl mb-3">🏫</div>
                <h3 className="text-lg font-black text-gray-900 mb-1">{nativeCopy("Schedule a Campus Visit")}</h3>
                <p className="text-xs text-gray-500 mb-4 flex-1">{nativeCopy("Come see the campus, meet our teachers, and experience a day at Universal One before committing. Free — no payment required.")}</p>
                <div className="text-2xl font-black text-teal-600 mb-4">{nativeCopy("Free")}</div>
                <div className="space-y-1 mb-5">
                  {["Tour the campus", "Meet our teachers", "Observe a class", "Ask all your questions"].map(f => (
                    <div key={f} className="flex items-center gap-2 text-xs text-gray-600">
                      <span className="text-teal-500 font-bold">✓</span> {f}
                    </div>
                  ))}
                </div>
                <a href={`/schedule-visit?leadId=${leadId}&name=${encodeURIComponent(form.parentName)}&email=${encodeURIComponent(form.parentEmail)}&student=${encodeURIComponent(form.studentFirstName + ' ' + form.studentLastName)}`}>
                  <button className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-black py-3 text-base rounded-xl shadow-lg transition-all">
                    {nativeCopy(" 📅 Book a Campus Visit ")}</button>
                </a>
                <p className="text-xs text-gray-400 text-center mt-2">{nativeCopy("Mérida campus · Mon–Fri")}</p>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 p-6 text-left">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="mb-2 text-3xl">🧭</div>
                  <h3 className="text-lg font-black text-gray-900">{nativeCopy("Choose Your STEAM Learning Tracks")}</h3>
                  <p className="mt-1 max-w-2xl text-xs leading-relaxed text-gray-600">{nativeCopy("Parents and students can now choose their top three afternoon learning tracks together. This preference form helps the Academy plan the right electives and intensive block for each learner.")}</p>
                </div>
                <a href="/track-selection" className="shrink-0">
                  <Button className="w-full bg-violet-600 font-black text-white shadow-lg hover:bg-violet-700 sm:w-auto">
                    {nativeCopy(" Select Your Tracks ")}<ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>
          </div>

          {/* Payment Section */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-teal-100 mb-8 text-left">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-teal-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{nativeCopy("Secure Your Spot")}</h3>
                <p className="text-sm text-gray-500">{nativeCopy("Pay your enrollment deposit to confirm your place")}</p>
              </div>
            </div>

            {/* Program Selector */}
            <div className="mb-4">
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">{nativeCopy("Select Program")}</Label>
              <select
                value={paymentProgramId}
                onChange={e => {
                  setPaymentProgramId(e.target.value);
                  const isMerida = STRIPE_PROGRAMS.find(p => p.id === e.target.value)?.type === "merida";
                  if (isMerida) setPaymentCurrency("mxn");
                  else if (paymentCurrency === "mxn") setPaymentCurrency("usd");
                }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-teal-400"
              >
                {STRIPE_PROGRAMS.map(p => (
                  <option key={p.id} value={p.id}>{nativeCopy(p.name)}</option>
                ))}
              </select>
            </div>

            {/* Currency Selector */}
            {STRIPE_PROGRAMS.find(p => p.id === paymentProgramId)?.type !== "merida" && (
              <div className="mb-6">
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">{nativeCopy("Payment Currency")}</Label>
                <div className="grid grid-cols-3 gap-2">
                  {CURRENCY_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setPaymentCurrency(opt.value)}
                      className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                        paymentCurrency === opt.value
                          ? "border-teal-500 bg-teal-50 text-teal-700"
                          : "border-gray-200 text-gray-600 hover:border-teal-300"
                      }`}
                    >
                      <span className="text-lg block mb-1">{opt.flag}</span>
                      {nativeCopy(opt.label)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mérida fixed currency notice */}
            {STRIPE_PROGRAMS.find(p => p.id === paymentProgramId)?.type === "merida" && (
              <div className="mb-6 p-3 bg-orange-50 border border-orange-200 rounded-xl flex items-center gap-3">
                <span className="text-2xl">{MERIDA_CURRENCY.flag}</span>
                <div>
                  <p className="text-sm font-semibold text-orange-800">{nativeCopy("Mérida Campus — Local Pricing")}</p>
                  <p className="text-sm text-orange-600">{nativeCopy(MERIDA_CURRENCY.label)}</p>
                </div>
              </div>
            )}

            <Button
              onClick={handlePayment}
              disabled={paymentLoading}
              className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold py-4 text-lg rounded-xl shadow-lg"
            >
              {paymentLoading ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> {nativeCopy(" Processing...")}</>
              ) : (
                <><CreditCard className="w-5 h-5 mr-2" /> {nativeCopy(" Pay Enrollment Deposit")}</>
              )}
            </Button>
            <p className="text-xs text-gray-400 text-center mt-3">
              {nativeCopy(" 🔒 Secured by Stripe. Use card ")}<strong>4242 4242 4242 4242</strong> {nativeCopy(" for test payments. ")}</p>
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
      data-translation-safe-form="admissions"
    >
      <NavBar />
      {/* Hero */}
      <div className="relative pt-36 pb-20 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-teal-400 rounded-full blur-3xl -mr-48 -mt-48" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-400 rounded-full blur-3xl -ml-48 -mb-48" />
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
          <Badge className="bg-teal-500/20 text-teal-300 border-teal-500/30 text-sm px-4 py-2 mb-6">
            ✨ {copy.badge}
          </Badge>
          <h1 className="text-5xl lg:text-6xl font-black text-white mb-4">
            {copy.title}
          </h1>
          <p className="text-xl text-white/70 max-w-2xl mx-auto mb-8">
            {copy.subtitle}
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-white/80 text-sm">
            {[language === "es" ? "Educación bilingüe" : "Bilingual education", language === "es" ? "Rutas internacionales" : "International pathways", language === "es" ? "Opciones presenciales y en línea" : "In-person and online options", language === "es" ? "Revisión individual" : "Individual review"].map(item => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-teal-400" />
                {item}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pb-20">
        <nav className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm" aria-label={copy.progressLabel}>
          <div className="mb-3 flex items-center justify-between"><span className="text-sm font-black text-white">{copy.progressLabel}</span><span className="text-xs font-bold text-teal-200">{selectedProgram ? "2 / 3" : "1 / 3"}</span></div>
          <ol className="grid grid-cols-3 gap-2" aria-label={copy.progressLabel}>
            {copy.progress.map((label, index) => {
              const complete = selectedProgram ? index === 0 : false;
              const active = selectedProgram ? index === 1 : index === 0;
              return <li key={label} className="min-w-0"><div className={`h-1.5 rounded-full ${complete ? "bg-teal-400" : active ? "bg-teal-300" : "bg-white/15"}`} /><p className={`mt-2 text-xs font-semibold ${active || complete ? "text-white" : "text-white/45"}`}>{index + 1}. {label}</p></li>;
            })}
          </ol>
        </nav>
        <section className="mb-6 flex flex-col gap-3 rounded-2xl border border-teal-300/20 bg-teal-400/5 p-4 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-black text-white">
              <Globe className="h-5 w-5 text-teal-400" /> {copy.step}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-white/60">{language === "es" ? "Primero elige la ruta de tu estudiante. No se solicita información personal ni pago en este paso." : "Choose your student's pathway first. No personal information or payment is requested at this step."}</p>
          </div>
          {selectedProgram && <Badge className="shrink-0 border-teal-300/30 bg-teal-400/15 px-3 py-1.5 text-teal-100">{copy.selected}: {nativeCopy(selectedProgram.name)}</Badge>}
        </section>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Program Cards */}
        <div className="lg:col-span-1 space-y-4">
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
                      {language === "es" ? "↓ Haz clic aquí para explorar gratis · MX$15,000/mes" : "↓ Click here to explore free · MX$15,000/month"}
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
          {programsList?.filter(prog => prog.location !== "merida").map(prog => (
            <motion.div
              key={prog.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedProgramId(prog.id)}
              className={`cursor-pointer rounded-2xl p-5 border-2 transition-all ${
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
              {prog.location === "online" && (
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
            </motion.div>
          ))}
          {/* Scholarship Preview */}
          {selectedProgram && <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-2xl p-5 mt-6">
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-5 h-5 text-amber-400" />
              <span className="text-amber-300 font-bold text-sm">{nativeCopy("Scholarship Available")}</span>
            </div>
            <p className="text-white/70 text-xs leading-relaxed">{copy.scholarshipNote}</p>
          </div>
          }
        </div>

        {/* Application Form */}
        <div className="lg:col-span-2">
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

          {applyMode === "student" && <div className="mb-6"><EnrollmentRequirements isSpanish={language === "es"} /></div>}

          {applyMode === "student" && !selectedProgram && (
            <Card className="border-teal-400/30 bg-gradient-to-br from-teal-500/15 to-emerald-500/10 backdrop-blur-sm">
              <CardContent className="p-8 text-center">
                <GraduationCap className="mx-auto h-10 w-10 text-teal-300" />
                <h2 className="mt-4 text-2xl font-black text-white">{copy.formGateTitle}</h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/70">{copy.formGateBody}</p>
                <p className="mt-5 text-xs text-teal-200/80">{copy.responseNote}</p>
              </CardContent>
            </Card>
          )}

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
                    <p className="text-white/50 text-sm mb-8">{nativeCopy("Our team will review your application and be in touch within 5–7 business days.")}</p>
                    <Button
                      onClick={() => { setStaffSubmitted(false); setStaffForm({ fullName: "", email: "", phone: "", positionInterest: "", coverLetter: "" }); setStaffCvKey(""); setStaffCvUrl(""); setStaffCvFileName(""); }}
                      variant="outline"
                      className="border-purple-400 text-purple-300 hover:bg-purple-500/10"
                    >
                      {nativeCopy(" Submit Another Application ")}</Button>
                  </div>
                ) : (
                  <form onSubmit={handleStaffSubmit} className="space-y-5">
                    {/* Full Name */}
                    <div>
                      <Label className="text-white/80 text-sm font-semibold mb-2 flex items-center gap-1">
                        <User className="w-4 h-4" /> {nativeCopy(" Full Name * ")}</Label>
                      <Input
                        value={staffForm.fullName}
                        onChange={e => setStaffForm(f => ({ ...f, fullName: e.target.value }))}
                        placeholder={nativeCopy("Your full name")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-purple-400"
                        required
                      />
                    </div>
                    {/* Email */}
                    <div>
                      <Label className="text-white/80 text-sm font-semibold mb-2 flex items-center gap-1">
                        {nativeCopy(" Email Address * ")}</Label>
                      <Input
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
                      <Label className="text-white/80 text-sm font-semibold mb-2">{nativeCopy("Phone Number (optional)")}</Label>
                      <Input
                        value={staffForm.phone}
                        onChange={e => setStaffForm(f => ({ ...f, phone: e.target.value }))}
                        placeholder="+1 555 000 0000"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-purple-400"
                      />
                    </div>
                    {/* Position of Interest */}
                    <div>
                      <Label className="text-white/80 text-sm font-semibold mb-2 flex items-center gap-1">
                        <Briefcase className="w-4 h-4" /> {nativeCopy(" Position of Interest * ")}</Label>
                      <Select
                        value={staffForm.positionInterest}
                        onValueChange={v => setStaffForm(f => ({ ...f, positionInterest: v }))}
                      >
                        <SelectTrigger className="bg-white/10 border-white/20 text-white focus:border-purple-400">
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
                    {/* CV Upload */}
                    <div>
                      <Label className="text-white/80 text-sm font-semibold mb-2 flex items-center gap-1">
                        <FileText className="w-4 h-4" /> {nativeCopy(" CV / Resume (PDF, optional) ")}</Label>
                      {staffCvFileName ? (
                        <div className="flex items-center gap-3 bg-purple-500/10 border border-purple-500/30 rounded-xl p-3">
                          <FileText className="w-5 h-5 text-purple-400 flex-shrink-0" />
                          <span className="text-white/80 text-sm truncate flex-1">{staffCvFileName}</span>
                          <button type="button" onClick={() => { setStaffCvKey(""); setStaffCvUrl(""); setStaffCvFileName(""); }} className="text-white/40 hover:text-red-400 transition-colors">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <label className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl p-6 cursor-pointer transition-all ${
                          staffCvUploading ? "border-purple-400/50 bg-purple-500/5" : "border-white/20 hover:border-purple-400/50 hover:bg-purple-500/5"
                        }`}>
                          {staffCvUploading ? (
                            <><Loader2 className="w-6 h-6 text-purple-400 animate-spin" /><span className="text-white/50 text-sm">{nativeCopy("Uploading...")}</span></>
                          ) : (
                            <><Upload className="w-6 h-6 text-white/30" /><span className="text-white/50 text-sm">{nativeCopy("Click to upload CV (PDF, max 16 MB)")}</span></>
                          )}
                          <input type="file" accept=".pdf" onChange={handleStaffCvUpload} className="hidden" disabled={staffCvUploading} />
                        </label>
                      )}
                    </div>
                    {/* Cover Letter */}
                    <div>
                      <Label className="text-white/80 text-sm font-semibold mb-2">{nativeCopy("Cover Letter / Message (optional)")}</Label>
                      <Textarea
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
          {applyMode === "student" && selectedProgram && (
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-black">{nativeCopy("Student Interest Form")}</CardTitle>
              <CardDescription className="text-white/60">
                {nativeCopy(" Complete this form to begin your admissions journey. All fields marked * are required. ")}</CardDescription>
              {selectedProgram && (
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
              <form id="application-form" onSubmit={handleSubmit} className="space-y-6">

                {/* Returning Family Toggle */}
                <div className={`rounded-2xl overflow-hidden border-2 transition-all ${
                  isReturning ? "border-emerald-500/50 bg-emerald-500/5" : "border-white/10 bg-white/3"
                }`}>
                  <button
                    type="button"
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
                          {nativeCopy(" Already enrolled? Skip what we have on file and confirm your next year tuition. ")}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isReturning && <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">{nativeCopy("Active")}</Badge>}
                      {isReturning ? <ChevronUp className="w-4 h-4 text-white/50" /> : <ChevronDown className="w-4 h-4 text-white/50" />}
                    </div>
                  </button>

                  {isReturning && (
                    <div className="px-5 pb-5 space-y-5 border-t border-emerald-500/20">
                      {/* Skip notice */}
                      <div className="mt-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <div className="text-emerald-300 font-bold text-sm mb-1">{nativeCopy("Welcome back!")}</div>
                            <p className="text-white/60 text-xs leading-relaxed">
                              {nativeCopy(" As a returning family, your student's academic records, parent contact details, and program history are already on file. Start with the parent or guardian email and the student's first name. If we need more detail to match the record, we will ask for the parent name and student last name. ")}</p>
                          </div>
                        </div>
                      </div>

                      {/* Existing Student ID */}
                      <div>
                        <Label className="text-emerald-300 text-sm font-bold mb-1 block">{nativeCopy("Existing Student ID ")}<span className="text-white/40 font-normal">{nativeCopy("(optional)")}</span></Label>
                        <p className="text-white/40 text-xs mb-2">{nativeCopy("Found in your previous acceptance letter or enrollment confirmation email.")}</p>
                        <Input
                          value={existingStudentId}
                          onChange={e => setExistingStudentId(e.target.value.toUpperCase())}
                          placeholder={nativeCopy("e.g. UNI-XXXXX001")}
                          className="bg-white/10 border-emerald-500/30 text-white placeholder:text-white/30 font-mono tracking-wider"
                        />
                      </div>

                      {/* Years enrolled */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-emerald-300 text-sm font-bold mb-1 block">{nativeCopy("First Enrollment Year")}</Label>
                          <Input
                            type="number"
                            min={2010}
                            max={new Date().getFullYear()}
                            value={enrollmentYear}
                            onChange={e => setEnrollmentYear(e.target.value)}
                            placeholder={String(new Date().getFullYear() - 1)}
                            className="bg-white/10 border-emerald-500/30 text-white placeholder:text-white/30"
                          />
                        </div>
                        <div>
                          <Label className="text-emerald-300 text-sm font-bold mb-1 block">{nativeCopy("Years with Us")}</Label>
                          <Select onValueChange={setYearsEnrolled} value={yearsEnrolled}>
                            <SelectTrigger className="bg-white/10 border-emerald-500/30 text-white">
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
                        <Label className="text-emerald-300 text-sm font-bold mb-1 block">{nativeCopy("Current Tuition Amount")}</Label>
                        <p className="text-white/40 text-xs mb-2">{nativeCopy("Enter what you are paying now. We will calculate your next year rate with the 6% annual adjustment.")}</p>
                        <div className="flex gap-3">
                          <Select onValueChange={setTuitionCurrency} value={tuitionCurrency}>
                            <SelectTrigger className="w-28 bg-white/10 border-emerald-500/30 text-white shrink-0">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="MXN">{nativeCopy("MX$ MXN")}</SelectItem>
                              <SelectItem value="USD">$ USD</SelectItem>
                              <SelectItem value="EUR">{nativeCopy("€ EUR")}</SelectItem>
                              <SelectItem value="GBP">{nativeCopy("£ GBP")}</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input
                            type="text"
                            inputMode="numeric"
                            value={currentTuition}
                            onChange={e => setCurrentTuition(e.target.value.replace(/[^0-9.]/g, ""))}
                            placeholder={nativeCopy("e.g. 15000")}
                            className="flex-1 bg-white/10 border-emerald-500/30 text-white placeholder:text-white/30"
                          />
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
                          <Label className="text-emerald-300 text-sm font-bold">{nativeCopy("Additional Students in Your Family")}</Label>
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
                                <button type="button" onClick={() => removeReturningStudent(s.id)} className="text-white/30 hover:text-red-400 transition-colors">
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="sm:col-span-1">
                                  <Label className="text-white/60 text-xs mb-1 block">{nativeCopy("Student Name")}</Label>
                                  <Input
                                    value={s.name}
                                    onChange={e => updateReturningStudent(s.id, "name", e.target.value)}
                                    placeholder={nativeCopy("Full name")}
                                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30 text-sm"
                                  />
                                </div>
                                <div>
                                  <Label className="text-white/60 text-xs mb-1 block">{nativeCopy("Currency")}</Label>
                                  <Select value={s.currency} onValueChange={v => updateReturningStudent(s.id, "currency", v)}>
                                    <SelectTrigger className="bg-white/10 border-white/20 text-white text-sm">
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
                                  <Label className="text-white/60 text-xs mb-1 block">{nativeCopy("Previous Tuition")}</Label>
                                  <Input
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

                      {/* Document Upload */}
                      <div>
                        <Label className="text-emerald-300 text-sm font-bold mb-1 block">{nativeCopy("Upload Documents ")}<span className="text-white/40 font-normal">{nativeCopy("(optional)")}</span></Label>
                        <p className="text-white/40 text-xs mb-3">{nativeCopy("Upload any updated medical records, expired passports, or other documents that need to be refreshed in your file. Accepted: PDF, JPG, PNG (max 16 MB each).")}</p>
                        <label className={`flex items-center justify-center gap-3 w-full border-2 border-dashed rounded-xl p-4 cursor-pointer transition-all ${
                          docUploading ? "border-emerald-500/50 bg-emerald-500/10" : "border-white/20 hover:border-emerald-500/40 hover:bg-emerald-500/5"
                        }`}>
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            className="hidden"
                            onChange={handleDocUpload}
                            disabled={docUploading}
                          />
                          {docUploading ? (
                            <><Loader2 className="w-5 h-5 text-emerald-400 animate-spin" /><span className="text-emerald-300 text-sm">{nativeCopy("Uploading...")}</span></>
                          ) : (
                            <><Upload className="w-5 h-5 text-white/40" /><span className="text-white/50 text-sm">{nativeCopy("Click to upload a document")}</span></>
                          )}
                        </label>
                        {uploadedDocs.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {uploadedDocs.map((doc, i) => (
                              <div key={i} className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
                                <div className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                                  <span className="text-white/80 text-xs truncate max-w-[200px]">{doc.fileName}</span>
                                  <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px] px-1.5">{doc.label}</Badge>
                                </div>
                                <button type="button" onClick={() => setUploadedDocs(prev => prev.filter((_, j) => j !== i))} className="text-white/30 hover:text-red-400 transition-colors ml-2">
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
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
                          <Label className="text-amber-300 text-sm font-bold mb-3 block">
                            {nativeCopy(" Was your child absent more than 15 days last year while on a scholarship? * ")}</Label>
                          <div className="flex gap-3">
                            <button
                              type="button"
                              onClick={() => setScholarshipAttendanceViolation(false)}
                              className={`flex-1 py-3 rounded-xl border-2 font-bold text-sm transition-all ${
                                scholarshipAttendanceViolation === false
                                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                                  : "border-white/20 text-white/50 hover:border-white/40"
                              }`}
                            >
                              {nativeCopy(" ✓ No — attendance was consistent ")}</button>
                            <button
                              type="button"
                              onClick={() => setScholarshipAttendanceViolation(true)}
                              className={`flex-1 py-3 rounded-xl border-2 font-bold text-sm transition-all ${
                                scholarshipAttendanceViolation === true
                                  ? "border-amber-500 bg-amber-500/20 text-amber-300"
                                  : "border-white/20 text-white/50 hover:border-white/40"
                              }`}
                            >
                              {nativeCopy(" Yes — there were absences ")}</button>
                          </div>
                          {scholarshipAttendanceViolation === true && (
                            <div className="mt-4">
                              <Label className="text-amber-300 text-sm font-bold mb-2 block">{nativeCopy("Please briefly explain the circumstances")}</Label>
                              <Textarea
                                value={attendanceViolationDetails}
                                onChange={e => setAttendanceViolationDetails(e.target.value)}
                                placeholder={nativeCopy("e.g. Medical emergency in March, family travel in April...")}
                                className="bg-white/10 border-amber-500/30 text-white placeholder:text-white/30 min-h-[80px]"
                              />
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

                {/* Student Info */}
                <div>
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-teal-600 rounded-full flex items-center justify-center text-xs text-white font-black">1</span>
                    {nativeCopy(" Student Information ")}{isReturning && <span className="text-white/40 text-xs font-normal">{nativeCopy("(confirm or update)")}</span>}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white/80 text-sm mb-1 block">{nativeCopy("First Name *")}</Label>
                      <Input
                        value={form.studentFirstName}
                        onChange={e => setForm(f => ({ ...f, studentFirstName: e.target.value }))}
                        placeholder={nativeCopy("Student's first name")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        required
                      />
                    </div>
                    <div>
                      <Label className="text-white/80 text-sm mb-1 block">{nativeCopy("Last Name *")}</Label>
                      <Input
                        value={form.studentLastName}
                        onChange={e => setForm(f => ({ ...f, studentLastName: e.target.value }))}
                        placeholder={nativeCopy("Student's last name")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        required={!isReturning}
                      />
                    </div>
                    <div>
                      <Label className="text-white/80 text-sm mb-1 block">{nativeCopy("Student Age")}</Label>
                      <Input
                        type="number"
                        min={3}
                        max={25}
                        step={1}
                        value={form.studentAge}
                        onChange={e => setForm(f => ({ ...f, studentAge: e.target.value }))}
                        placeholder={nativeCopy("Age")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      />
                    </div>
                    <div>
                      <Label className="text-white/80 text-sm mb-1 block">{nativeCopy("Academic Interest")}</Label>
                      <Select onValueChange={v => setForm(f => ({ ...f, academicInterest: v }))}>
                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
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

                {/* Parent Info */}
                <div>
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-teal-600 rounded-full flex items-center justify-center text-xs text-white font-black">2</span>
                    {nativeCopy(" Parent / Guardian Information ")}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <Label className="text-white/80 text-sm mb-1 block">{nativeCopy("Full Name *")}</Label>
                      <Input
                        value={form.parentName}
                        onChange={e => setForm(f => ({ ...f, parentName: e.target.value }))}
                        placeholder={nativeCopy("Parent or guardian full name")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        required={!isReturning}
                      />
                    </div>
                    <div>
                      <Label className="text-white/80 text-sm mb-1 block">{nativeCopy("Email Address *")}</Label>
                      <Input
                        type="email"
                        value={form.parentEmail}
                        onChange={e => setForm(f => ({ ...f, parentEmail: e.target.value }))}
                        placeholder="your@email.com"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        required
                      />
                    </div>
                    <div>
                      <Label className="text-white/80 text-sm mb-1 block">{nativeCopy("Phone Number")}</Label>
                      <Input
                        value={form.parentPhone}
                        onChange={e => setForm(f => ({ ...f, parentPhone: e.target.value }))}
                        placeholder="+1 (555) 000-0000"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      />
                    </div>
                    <div>
                      <Label className="text-white/80 text-sm mb-1 block">{nativeCopy("Country")}</Label>
                      <Input
                        value={form.country}
                        onChange={e => setForm(f => ({ ...f, country: e.target.value }))}
                        placeholder={nativeCopy("Your country")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      />
                    </div>
                    <div>
                      <Label className="text-white/80 text-sm mb-1 block">{nativeCopy("Inquiry Type")}</Label>
                      <Select onValueChange={v => setForm(f => ({ ...f, inquiryType: v }))}>
                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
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

                {/* Message */}
                <div>
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-teal-600 rounded-full flex items-center justify-center text-xs text-white font-black">3</span>
                    {nativeCopy(" Tell Us About Your Scholar ")}</h3>
                  <Textarea
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    placeholder={nativeCopy("Share your child's goals, achievements, interests, and what excites them about Universal One...")}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40 min-h-[120px]"
                  />
                  <div className="mt-4 p-4 bg-white/5 border border-white/10 rounded-xl">
                    <Label className="text-white/80 text-sm font-semibold mb-1 block flex items-center gap-2">
                      <span>🤝</span> {nativeCopy(" Were you referred by someone? ")}</Label>
                    <p className="text-white/40 text-xs mb-2">{nativeCopy("If a current family, staff member, or community partner referred you, please list their name below.")}</p>
                    <Input
                      value={form.referralName}
                      onChange={e => setForm(f => ({ ...f, referralName: e.target.value }))}
                      placeholder={nativeCopy("e.g. The García Family, Coach Martínez, Dr. López...")}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                    />
                  </div>
                </div>

                {/* Section 4: Scholarship Consideration */}
                <div className="border border-amber-500/30 rounded-2xl overflow-hidden">
                  {/* Header toggle */}
                  <button
                    type="button"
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
                    <div className="p-5 space-y-5 bg-amber-500/5">
                      <p className="text-white/60 text-xs leading-relaxed">
                        {nativeCopy(" Scholarships are awarded based on a holistic review of each application — including grades, communication, extracurricular involvement, and financial need. Every applicant who qualifies will be considered. ")}</p>

                      {/* Monthly budget */}
                      <div>
                        <Label className="text-amber-300 text-sm font-bold mb-2 block">
                          {nativeCopy(" What can your family afford to invest monthly? * ")}</Label>
                        <p className="text-white/50 text-xs mb-2">
                          {nativeCopy(" Please be honest — this helps our committee find the right scholarship tier for your family. You will never miss a day of school due to finances. ")}</p>
                        <Select onValueChange={setMonthlyBudget}>
                          <SelectTrigger className="bg-white/10 border-amber-500/30 text-white">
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
                        </Select>
                      </div>

                      {/* Grades description */}
                      <div>
                        <Label className="text-amber-300 text-sm font-bold mb-2 block">
                          {nativeCopy(" Student's Academic Standing ")}</Label>
                        <Select onValueChange={setGradesDescription}>
                          <SelectTrigger className="bg-white/10 border-amber-500/30 text-white">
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
                        <Label className="text-amber-300 text-sm font-bold mb-2 block">
                          {nativeCopy(" Extracurricular Activities & Talents ")}</Label>
                        <Textarea
                          value={extracurriculars}
                          onChange={e => setExtracurriculars(e.target.value)}
                          placeholder={nativeCopy("Sports, music, art, community service, leadership roles, competitions, languages spoken...")}
                          className="bg-white/10 border-amber-500/30 text-white placeholder:text-white/40 min-h-[80px]"
                        />
                      </div>

                      {/* Scholarship essay */}
                      <div>
                        <Label className="text-amber-300 text-sm font-bold mb-2 block">
                          {nativeCopy(" Why does your child deserve this scholarship? ")}<span className="text-white/40 font-normal">{nativeCopy("(Scholarship Essay)")}</span>
                        </Label>
                        <p className="text-white/50 text-xs mb-2">
                          {nativeCopy(" Tell us about your child's character, dreams, and why Universal One is the right environment for them. This is your family's voice — write from the heart. ")}</p>
                        <Textarea
                          value={scholarshipEssay}
                          onChange={e => setScholarshipEssay(e.target.value)}
                          placeholder={nativeCopy("My child has always shown a passion for learning... They have overcome challenges such as... Their dream is to...")}
                          className="bg-white/10 border-amber-500/30 text-white placeholder:text-white/40 min-h-[140px]"
                        />
                      </div>

                      <div className="bg-teal-500/10 border border-teal-500/20 rounded-xl p-4">
                        <p className="text-teal-300 text-xs leading-relaxed">
                          <strong>{nativeCopy("Our Promise:")}</strong> {nativeCopy(" Every family that applies for a scholarship will receive a personal review from our Admissions Committee. Scholarships are awarded at acceptance and range from 10% to 90% of tuition. No student will be turned away due to finances alone. ")}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Submit */}
                <div className="pt-4 border-t border-white/10">
                  <div className="flex items-start gap-3 mb-6 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                    <Award className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <p className="text-white/70 text-sm">
                      <strong className="text-amber-300">{nativeCopy("Scholarship Note:")}</strong> {nativeCopy(" Every accepted student receives a named scholarship award. Our committee reviews each application individually — you are never just a number. ")}</p>
                  </div>
                  <Button
                    type="submit"
                    disabled={submitMutation.isPending}
                    className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-black text-lg py-6 rounded-xl shadow-xl hover:shadow-teal-500/30 transition-all"
                  >
                    {submitMutation.isPending ? (
                      <span className="flex items-center gap-2"><span className="animate-spin">⏳</span> {nativeCopy(" Submitting Application...")}</span>
                    ) : (
                      <span className="flex items-center gap-2">{nativeCopy("Submit Application ")}<ArrowRight className="w-5 h-5" /></span>
                    )}
                  </Button>
                  <p className="text-white/40 text-xs text-center mt-3">
                    {nativeCopy(" By submitting, you agree to be contacted by our Admissions team. Your information is kept strictly confidential. ")}</p>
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
