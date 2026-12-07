import { useNativeStaticCopy } from "@/lib/nativeStaticCopy";
import { useState } from "react";
import { campusDate, validateVisitRequest, type JourneyIssue } from "@/lib/admissionsJourney";
import { JourneyErrors, JourneyFieldError } from "@/lib/JourneyFeedback";
import { consumeTourBookingPrefill } from "@shared/chatTour";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, Users, CheckCircle, Loader2, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import ParentResourcesCard from "@/components/ParentResourcesCard";
import VisitExperienceSlideshow from "@/components/VisitExperienceSlideshow";
import ParentStoryQuestions from "@/components/ParentStoryQuestions";

const TIME_SLOTS = [
  "9:00 AM", "10:00 AM", "11:00 AM",
  "12:00 PM", "2:00 PM", "3:00 PM", "4:00 PM",
];

const VISIT_TYPES = [
  { id: "campus_tour", label: "Campus Tour", icon: "🏫", desc: "Walk through our facilities, classrooms, and outdoor spaces" },
  { id: "shadow_day", label: "Shadow Day", icon: "🎒", desc: "Your child spends a morning attending classes with current students" },
  { id: "meet_teachers", label: "Meet the Teachers", icon: "👩‍🏫", desc: "Sit down with our lead educators to discuss your child's learning needs" },
  { id: "full_experience", label: "Full Experience", icon: "⭐", desc: "All of the above — tour, shadow, and teacher meeting in one visit" },
];

export default function ScheduleVisit() {
  const nativeCopy = useNativeStaticCopy();
  const [prefill] = useState(() => consumeTourBookingPrefill());
  const { language } = useLanguage();
  const isSpanish = language === "es";

  const [submitted, setSubmitted] = useState(false);
  const [issues, setIssues] = useState<JourneyIssue[]>([]);
  const [contactPreference, setContactPreference] = useState<"email" | "phone">("email");
  const caveat = isSpanish ? "Esta es una solicitud, no una cita confirmada. Admisiones se pondrá en contacto contigo para confirmar la disponibilidad." : "This is a request, not a confirmed appointment. Admissions will contact you to confirm availability.";
  const fieldError = (field: string) => <JourneyFieldError prefix="visit" field={field} issues={issues} language={language} />;
  const fieldAccessibility = (field: string) => ({ id: `visit-${field}`, name: field, "aria-invalid": issues.some(issue => issue.field === field) || undefined, "aria-describedby": `${issues.some(issue => issue.field === field) ? `visit-${field}-error ` : ""}visit-form-help${field === "preferredDate" ? " visit-timezone visit-date-help" : ""}` });
  const [form, setForm] = useState({
    parentName: "",
    email: prefill?.email || "",
    phone: "",
    studentName: "",
    studentAge: "",
    preferredDate: prefill?.date || "",
    preferredTime: TIME_SLOTS.includes(prefill?.time || "") ? prefill!.time! : "10:00 AM",
    visitType: "campus_tour",
    questions: "",
    leadId: "",
  });

  const submitVisit = trpc.admissions.scheduleVisit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success(isSpanish ? "Solicitud de visita recibida; pendiente de confirmación." : "Visit request received; awaiting confirmation.");
    },
    onError: () => {
      toast.error(isSpanish ? "No pudimos enviar la solicitud. Inténtalo de nuevo o contacta a Admisiones." : "We could not send the request. Try again or contact Admissions.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateVisitRequest(form);
    if (contactPreference === "phone" && !form.phone.trim()) validation.push({ field: "parentPhone", kind: "required" });
    setIssues(validation);
    if (validation.length) return;
    submitVisit.mutate({ ...form, parentName: form.parentName.trim(), email: form.email.trim(), questions: [form.questions.trim(), `Preferred contact: ${contactPreference}`].filter(Boolean).join("\n\n"), preferredLanguage: language });
  };

  const set = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));

  if (submitted) {
    return (
      <div className="notranslate min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50" translate="no" data-translation-safe-form="visit" lang={isSpanish ? "es-MX" : "en"}>
        <NavBar />
        <div className="flex items-center justify-center min-h-screen pt-20 px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-lg w-full text-center"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-teal-400 to-emerald-500 rounded-full flex items-center justify-center shadow-2xl mx-auto mb-6">
              <CheckCircle className="w-14 h-14 text-white" />
            </div>
            <h1 className="text-4xl font-black text-gray-900 mb-4">{isSpanish ? "¡Visita solicitada!" : "Visit Requested! 🎉"}</h1>
            <p className="text-lg text-gray-600 mb-8">
              {caveat} {isSpanish ? "Correo de contacto:" : "Contact email:"} <strong>{form.email}</strong>.
            </p>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-teal-100 mb-8 text-left">
              <h3 className="font-bold text-gray-900 mb-4">{isSpanish ? "Tus preferencias solicitadas" : "Your requested preferences"}</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-teal-600" />
                  <span className="text-sm text-gray-700"><strong>{isSpanish ? "Fecha preferida:" : "Preferred date:"}</strong> {form.preferredDate}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-teal-600" />
                  <span className="text-sm text-gray-700"><strong>{isSpanish ? "Hora preferida:" : "Preferred time:"}</strong> {form.preferredTime} · America/Merida (UTC−06:00)</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-teal-600" />
                  <span className="text-sm text-gray-700"><strong>{nativeCopy("Location:")}</strong> {nativeCopy(" Universal One International Academy, Mérida, Yucatán")}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="w-4 h-4 text-teal-600" />
                  <span className="text-sm text-gray-700"><strong>{nativeCopy("Visit type:")}</strong> {nativeCopy(VISIT_TYPES.find(v => v.id === form.visitType)?.label)}</span>
                </div>
              </div>
            </div>

            <div className="bg-teal-50 border border-teal-200 rounded-2xl p-5 mb-8 text-left">
              <p className="text-teal-800 text-sm font-bold mb-2">{nativeCopy("Ready to take the next step?")}</p>
              <p className="text-teal-700 text-xs mb-4">{isSpanish ? "Puedes solicitar admisión sin visitar el campus y sin realizar un pago en línea. La solicitud no garantiza admisión ni inscripción." : "You can apply without visiting campus or making an online payment. An application does not guarantee admission or enrollment."}</p>
              <a href="/apply">
                <button className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2">
                  {nativeCopy(" Complete Your Application ")}<ArrowRight className="w-4 h-4" />
                </button>
              </a>
            </div>

            <a href="/" className="text-teal-600 hover:underline text-sm">{nativeCopy("← Return to Home")}</a>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50">
      <NavBar />
      <div className="notranslate pt-24 pb-20 px-4" translate="no" data-translation-safe-form="visit" lang={isSpanish ? "es-MX" : "en"}>
        <div className="max-w-3xl mx-auto">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-teal-100 text-teal-700 text-sm font-semibold px-4 py-2 rounded-full mb-4">
              <Calendar className="w-4 h-4" /> {isSpanish ? "Visita al campus sin costo" : "Free Campus Visit"}
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
              {isSpanish ? "Solicitar una visita" : "Request a visit"}
            </h1>
            <p className="text-xl text-gray-600 max-w-xl mx-auto">
              {isSpanish ? "Ven a conocer Universal One en acción. Conoce a nuestros educadores, recorre el campus y permite que tu estudiante experimente un día en nuestra comunidad, sin compromiso." : "Come see Universal One in action. Meet our teachers, tour the campus, and let your child experience a day in our community — no commitment required."}
            </p>
          </motion.div>

          <div className="mb-10 grid gap-6 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
            <VisitExperienceSlideshow />
            <div className="rounded-3xl border border-teal-100 bg-white p-6 shadow-sm sm:p-8">
              <p className="text-xs font-black uppercase tracking-[.16em] text-teal-700">{isSpanish ? "Antes de venir" : "Before you visit"}</p>
              <h2 className="mt-3 text-2xl font-black text-slate-950">{isSpanish ? "Llega con las preguntas que importan." : "Arrive with the questions that matter."}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{isSpanish ? "Descarga el media kit y la presentación antes de tu visita. Así podremos dedicar más tiempo a la historia y necesidades de tu estudiante." : "Download the media kit and presentation before your visit. That lets us spend more time on your student’s story and needs."}</p>
              <a href="#family-resources" className="mt-5 inline-flex text-sm font-black text-teal-700 underline decoration-teal-300 decoration-2 underline-offset-4">{isSpanish ? "Ver recursos para familias" : "View family resources"}</a>
            </div>
          </div>

          {/* What to Expect */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10"
          >
            {[
              { icon: "🏫", label: "Campus Tour", desc: "See our classrooms & facilities" },
              { icon: "👩‍🏫", label: "Meet Teachers", desc: "Talk to our educators directly" },
              { icon: "🎒", label: "Shadow a Class", desc: "Your child joins for a morning" },
              { icon: "❓", label: "Q&A Session", desc: "All your questions answered" },
            ].map(item => (
              <div key={nativeCopy(item.label)} className="bg-white rounded-2xl p-4 text-center shadow-sm border border-teal-100">
                <div className="text-3xl mb-2">{item.icon}</div>
                <div className="font-bold text-gray-900 text-sm">{nativeCopy(item.label)}</div>
                <div className="text-xs text-gray-500 mt-1">{nativeCopy(item.desc)}</div>
              </div>
            ))}
          </motion.div>

          <div id="family-resources" className="mb-10 scroll-mt-24"><ParentResourcesCard compact /></div>
          <div className="mb-10"><ParentStoryQuestions /></div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            aria-describedby="visit-request-caveat visit-form-help"
            noValidate
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl shadow-xl border border-teal-100 p-5 sm:p-8 md:p-10"
          >
            <p id="visit-form-help" className="mb-5 text-sm leading-6 text-slate-700">{isSpanish ? "* Obligatorio. Los demás campos son opcionales. No incluyas documentos, información médica ni datos de identidad. Tus respuestas no se guardan al salir de esta página." : "* Required. Other fields are optional. Do not include documents, medical information, or identity details. Answers are not saved when you leave this page."}</p>
            <p id="visit-request-caveat" className="mb-5 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm leading-6 text-teal-950">{caveat}</p>
            <p id="visit-timezone" className="mb-5 text-sm font-semibold text-slate-800">{isSpanish ? "Campus para esta solicitud: Mérida. Horario local del campus: America/Merida (UTC−06:00), sin cambio estacional. Para Denver o una consulta, contacta a Admisiones; este formulario no reserva visitas en Denver." : "Campus for this request: Mérida. Campus-local time: America/Merida (UTC−06:00), no seasonal clock change. For Denver or a consultation, contact Admissions; this form does not book Denver visits."} <a href="mailto:admissions@universaloneacademy.com" className="inline-flex min-h-11 items-center text-teal-800 underline">{isSpanish ? "Contacta a Admisiones" : "Contact Admissions"}</a></p>
            <p className="mb-5 text-sm text-slate-700">{isSpanish ? "La visita es opcional. " : "A visit is optional. "}<a href="/apply" className="inline-flex min-h-11 items-center text-teal-800 underline">{isSpanish ? "Solicitar admisión ahora" : "Apply now"}</a></p>
            <JourneyErrors issues={issues} language={language} prefix="visit" />
            {/* Section 1: Your Info */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 bg-teal-600 text-white rounded-full flex items-center justify-center text-sm font-black">1</div>
                <h2 className="text-lg font-black text-gray-900">{nativeCopy("Your Contact Information")}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="visit-parentName" className="text-sm font-semibold text-gray-700 mb-1 block">{nativeCopy("Parent / Guardian Name *")}</Label>
                  <Input {...fieldAccessibility("parentName")} autoComplete="section-parent name" maxLength={200}
                    value={form.parentName}
                    onChange={e => set("parentName", e.target.value)}
                    placeholder={nativeCopy("Your full name")}
                    required
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />{fieldError("parentName")}
                </div>
                <div>
                  <Label htmlFor="visit-email" className="text-sm font-semibold text-gray-700 mb-1 block">{nativeCopy("Email Address *")}</Label>
                  <Input {...fieldAccessibility("email")} autoComplete="section-parent email" maxLength={320}
                    type="email"
                    value={form.email}
                    onChange={e => set("email", e.target.value)}
                    placeholder="your@email.com"
                    required
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />{fieldError("email")}
                </div>
                <fieldset className="md:col-span-2"><legend className="text-sm font-semibold text-slate-800">{isSpanish ? "Contacto preferido *" : "Preferred contact *"}</legend><div className="flex flex-wrap gap-4">{(["email", "phone"] as const).map(value => <label key={value} className="flex min-h-11 items-center gap-2 text-sm"><input type="radio" name="visit-contactPreference" value={value} checked={contactPreference === value} onChange={() => setContactPreference(value)} />{value === "email" ? (isSpanish ? "Correo electrónico" : "Email") : (isSpanish ? "Teléfono / WhatsApp" : "Phone / WhatsApp")}</label>)}</div></fieldset>
                <div hidden={contactPreference !== "phone"}>
                  <Label htmlFor="visit-parentPhone" className="text-sm font-semibold text-gray-700 mb-1 block">{isSpanish ? "Teléfono / WhatsApp *" : "Phone / WhatsApp *"}</Label>
                  <Input {...fieldAccessibility("parentPhone")} autoComplete="section-parent tel" type="tel" required={contactPreference === "phone"} maxLength={50}
                    value={form.phone}
                    onChange={e => set("phone", e.target.value)}
                    placeholder="+52 999 000 0000"
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />{fieldError("parentPhone")}
                </div>
                <div>
                  <Label htmlFor="visit-studentName" className="text-sm font-semibold text-gray-700 mb-1 block">{isSpanish ? "Nombre del estudiante (opcional)" : "Student name (optional)"}</Label>
                  <Input {...fieldAccessibility("studentName")} autoComplete="section-student name" maxLength={200}
                    value={form.studentName}
                    onChange={e => set("studentName", e.target.value)}
                    placeholder={nativeCopy("Child's full name")}
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />{fieldError("studentName")}
                </div>
                <div>
                  <Label htmlFor="visit-studentAge" className="text-sm font-semibold text-gray-700 mb-1 block">{isSpanish ? "Edad del estudiante (opcional)" : "Student age (optional)"}</Label>
                  <Input {...fieldAccessibility("studentAge")} autoComplete="off" inputMode="numeric"
                    value={form.studentAge}
                    onChange={e => set("studentAge", e.target.value)}
                    placeholder={nativeCopy("e.g. 8")}
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />{fieldError("studentAge")}
                </div>
              </div>
            </div>

            {/* Section 2: Visit Details */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 bg-teal-600 text-white rounded-full flex items-center justify-center text-sm font-black">2</div>
                <h2 className="text-lg font-black text-gray-900">{nativeCopy("Visit Preferences")}</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                <div>
                  <Label htmlFor="visit-preferredDate" className="text-sm font-semibold text-gray-700 mb-1 block">{nativeCopy("Preferred Date *")}</Label>
                  <Input {...fieldAccessibility("preferredDate")} autoComplete="off"
                    type="date"
                    value={form.preferredDate}
                    onChange={e => set("preferredDate", e.target.value)}
                    min={campusDate()}
                    required
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />{fieldError("preferredDate")}
                  <p id="visit-date-help" className="text-xs text-gray-600 mt-1">{isSpanish ? "Elige de lunes a viernes en la fecha local de Mérida. Admisiones confirma la disponibilidad; no se muestran espacios reservables." : "Choose Monday–Friday using the Mérida local date. Admissions confirms availability; these are not reservable slots."}</p>
                </div>
                <fieldset aria-describedby="visit-timezone visit-request-caveat"><legend className="text-sm font-semibold text-gray-700">{isSpanish ? "Hora preferida (hora de Mérida)" : "Preferred time (Mérida time)"}</legend><div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">{TIME_SLOTS.map(slot => <label key={slot} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 p-2 text-xs font-semibold ${form.preferredTime === slot ? "border-teal-600 bg-teal-50 text-teal-950" : "border-gray-200 text-gray-700"}`}><input type="radio" name="preferredTime" value={slot} checked={form.preferredTime === slot} onChange={() => set("preferredTime", slot)} />{slot}</label>)}</div></fieldset>
              </div>

              <fieldset><legend className="text-sm font-semibold text-gray-700">{isSpanish ? "Tipo de visita solicitada" : "Requested visit type"}</legend><div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">{VISIT_TYPES.map(vt => <label key={vt.id} className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border-2 p-4 ${form.visitType === vt.id ? "border-teal-600 bg-teal-50" : "border-gray-200"}`}><input type="radio" name="visitType" value={vt.id} checked={form.visitType === vt.id} onChange={() => set("visitType", vt.id)} className="mt-1" /><span><span className="block text-sm font-bold text-gray-900">{nativeCopy(vt.label)}</span><span className="mt-1 block text-xs text-gray-600">{nativeCopy(vt.desc)}</span></span></label>)}</div></fieldset>
            </div>

            {/* Section 3: Questions */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 bg-teal-600 text-white rounded-full flex items-center justify-center text-sm font-black">3</div>
                <h2 className="text-lg font-black text-gray-900">{isSpanish ? "Preguntas para Admisiones (opcional)" : "Questions for Admissions (optional)"}</h2>
              </div>
              <Label htmlFor="visit-questions" className="mb-2 block text-sm font-semibold text-slate-800">{isSpanish ? "Tus preguntas (opcional)" : "Your questions (optional)"}</Label>
              <Textarea {...fieldAccessibility("questions")} autoComplete="off" maxLength={5000}
                value={form.questions}
                onChange={e => set("questions", e.target.value)}
                placeholder={isSpanish ? "Preguntas o temas para conversar, sin datos médicos ni documentos" : "Questions or topics to discuss, without medical details or documents"}
                rows={4}
                className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
              />{fieldError("questions")}
            </div>

            {/* Location Info */}
            <div className="bg-teal-50 border border-teal-200 rounded-2xl p-5 mb-8 flex items-start gap-4">
              <MapPin className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-teal-800 text-sm">{nativeCopy("Universal One International Academy")}</p>
                <p className="text-teal-700 text-xs mt-1">{nativeCopy("Mérida, Yucatán, México · Monday through Friday")}</p>
                <p className="text-teal-600 text-xs mt-1">{nativeCopy("Exact address and directions will be sent upon confirmation.")}</p>
              </div>
            </div>

            <Button
              type="submit"
              disabled={submitVisit.isPending}
              className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-black min-h-11 h-auto whitespace-normal px-4 py-4 text-lg rounded-xl shadow-lg"
            >
              {submitVisit.isPending ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> {isSpanish ? " Enviando solicitud…" : " Sending request…"}</>
              ) : (
                <><Calendar className="w-5 h-5 mr-2" /> {nativeCopy(" Request Campus Visit")}</>
              )}
            </Button>
            <p className="text-xs text-gray-400 text-center mt-3">
              {caveat}</p>
          </motion.form>
        </div>
      </div>
      <Footer />
    </div>
  );
}
