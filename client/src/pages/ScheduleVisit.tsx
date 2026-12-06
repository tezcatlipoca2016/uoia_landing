import { useNativeStaticCopy } from "@/lib/nativeStaticCopy";
import { useState } from "react";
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
import { useSearch } from "wouter";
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
  const search = useSearch();
  const params = new URLSearchParams(search);
  const { language } = useLanguage();
  const isSpanish = language === "es";

  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    parentName: params.get("name") || "",
    email: params.get("email") || "",
    phone: "",
    studentName: params.get("student") || "",
    studentAge: "",
    preferredDate: params.get("date") || "",
    preferredTime: params.get("time") || "10:00 AM",
    visitType: "campus_tour",
    questions: "",
    leadId: params.get("leadId") || "",
  });

  const submitVisit = trpc.admissions.scheduleVisit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success(nativeCopy("Visit scheduled! We'll confirm within 24 hours."));
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || nativeCopy("Could not schedule visit. Please try again."));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.parentName || !form.email || !form.preferredDate) {
      toast.error(nativeCopy("Please fill in your name, email, and preferred date."));
      return;
    }
    submitVisit.mutate({ ...form, preferredLanguage: language });
  };

  const set = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));

  if (submitted) {
    return (
      <div className="notranslate min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50" translate="no" data-translation-safe-form="visit">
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
              {isSpanish ? "Confirmaremos tu visita al campus dentro de " : "We'll confirm your campus visit within "}<strong>{nativeCopy("24 hours")}</strong>{isSpanish ? " y enviaremos los detalles a " : " and send details to "}<strong>{form.email}</strong>.
            </p>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-teal-100 mb-8 text-left">
              <h3 className="font-bold text-gray-900 mb-4">{nativeCopy("Your Visit Details")}</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-teal-600" />
                  <span className="text-sm text-gray-700"><strong>{nativeCopy("Date:")}</strong> {form.preferredDate}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-teal-600" />
                  <span className="text-sm text-gray-700"><strong>{nativeCopy("Time:")}</strong> {form.preferredTime}</span>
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
              <p className="text-teal-700 text-xs mb-4">{nativeCopy("After your visit, you can complete the application by paying the $99 Assessment Fee to officially register for 2026–2027.")}</p>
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
      <div className="notranslate pt-24 pb-20 px-4" translate="no" data-translation-safe-form="visit">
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
              {isSpanish ? <>{nativeCopy("Agenda una ")}<span className="text-teal-600">{nativeCopy("visita al campus")}</span></> : <>{nativeCopy("Schedule a ")}<span className="text-teal-600">{nativeCopy("Campus Visit")}</span></>}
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
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl shadow-xl border border-teal-100 p-8 md:p-10"
          >
            {/* Section 1: Your Info */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 bg-teal-600 text-white rounded-full flex items-center justify-center text-sm font-black">1</div>
                <h2 className="text-lg font-black text-gray-900">{nativeCopy("Your Contact Information")}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-1 block">{nativeCopy("Parent / Guardian Name *")}</Label>
                  <Input
                    value={form.parentName}
                    onChange={e => set("parentName", e.target.value)}
                    placeholder={nativeCopy("Your full name")}
                    required
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-1 block">{nativeCopy("Email Address *")}</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={e => set("email", e.target.value)}
                    placeholder="your@email.com"
                    required
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-1 block">{nativeCopy("Phone / WhatsApp")}</Label>
                  <Input
                    value={form.phone}
                    onChange={e => set("phone", e.target.value)}
                    placeholder="+52 999 000 0000"
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-1 block">{nativeCopy("Student's Name")}</Label>
                  <Input
                    value={form.studentName}
                    onChange={e => set("studentName", e.target.value)}
                    placeholder={nativeCopy("Child's full name")}
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-1 block">{nativeCopy("Student's Age")}</Label>
                  <Input
                    value={form.studentAge}
                    onChange={e => set("studentAge", e.target.value)}
                    placeholder={nativeCopy("e.g. 8")}
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />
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
                  <Label className="text-sm font-semibold text-gray-700 mb-1 block">{nativeCopy("Preferred Date *")}</Label>
                  <Input
                    type="date"
                    value={form.preferredDate}
                    onChange={e => set("preferredDate", e.target.value)}
                    min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                    required
                    className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                  />
                  <p className="text-xs text-gray-400 mt-1">{nativeCopy("Monday – Friday only. We'll confirm availability.")}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-1 block">{nativeCopy("Preferred Time")}</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map(slot => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => set("preferredTime", slot)}
                        className={`py-2 px-1 rounded-xl border-2 text-xs font-semibold transition-all ${
                          form.preferredTime === slot
                            ? "border-teal-500 bg-teal-50 text-teal-700"
                            : "border-gray-200 text-gray-600 hover:border-teal-300"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-3 block">{nativeCopy("Type of Visit")}</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {VISIT_TYPES.map(vt => (
                    <button
                      key={vt.id}
                      type="button"
                      onClick={() => set("visitType", vt.id)}
                      className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                        form.visitType === vt.id
                          ? "border-teal-500 bg-teal-50"
                          : "border-gray-200 hover:border-teal-300"
                      }`}
                    >
                      <span className="text-2xl flex-shrink-0">{vt.icon}</span>
                      <div>
                        <div className="font-bold text-sm text-gray-900">{nativeCopy(vt.label)}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{nativeCopy(vt.desc)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Section 3: Questions */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 bg-teal-600 text-white rounded-full flex items-center justify-center text-sm font-black">3</div>
                <h2 className="text-lg font-black text-gray-900">{nativeCopy("Anything You'd Like Us to Know?")}</h2>
              </div>
              <Textarea
                value={form.questions}
                onChange={e => set("questions", e.target.value)}
                placeholder={nativeCopy("Any questions, special needs, or topics you'd like to discuss during your visit...")}
                rows={4}
                className="border-gray-200 focus:border-teal-400 focus:ring-teal-400"
              />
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
              className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-black py-4 text-lg rounded-xl shadow-lg"
            >
              {submitVisit.isPending ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> {nativeCopy(" Scheduling...")}</>
              ) : (
                <><Calendar className="w-5 h-5 mr-2" /> {nativeCopy(" Request Campus Visit")}</>
              )}
            </Button>
            <p className="text-xs text-gray-400 text-center mt-3">
              {nativeCopy(" Free · No commitment required · We'll confirm within 24 hours ")}</p>
          </motion.form>
        </div>
      </div>
      <Footer />
    </div>
  );
}
