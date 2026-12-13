import { useNativeStaticCopy } from "@/lib/nativeStaticCopy";
import Footer from "@/components/Footer";
import ParentStoryQuestions from "@/components/ParentStoryQuestions";
import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import NavBar from "@/components/NavBar";
import { MapPin, Phone, Mail, Globe, Facebook, Instagram, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { getEdTechLicenseInquiry } from "@/lib/edTechLicensing";

const CAMPUSES = [
  { city: "Mérida", country: "Mexico", flag: "🇲🇽", address: "Calle 18 101, 97345 Conkal, Yucatán", currency: "Day Student: MX$15,000/mo · Residential: MX$25,000/mo" },
  { city: "Denver", country: "USA", flag: "🇺🇸", address: "Denver, Colorado, USA", currency: "USD $1,500/month · 5-month program" },
];

export default function Contact() {
  const nativeCopy = useNativeStaticCopy();
  const { language } = useLanguage();
  const isSkateboardInquiry = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("program") === "skateboard-academy";
  const licenseInquiry = getEdTechLicenseInquiry(new URLSearchParams(typeof window !== "undefined" ? window.location.search : ""), language === "es");
  const [form, setForm] = useState(() => ({
    name: "", email: "", phone: "",
    subject: licenseInquiry?.subject ?? (isSkateboardInquiry ? "Skateboard Academy / NIIK Skate" : ""),
    message: licenseInquiry?.message ?? (isSkateboardInquiry ? (language === "es" ? "Me interesan las clases de skate de viernes y sábados. ¿Me pueden compartir horarios, costos, equipo necesario y cómo empezar?" : "I'm interested in Friday and Saturday skateboarding classes. Please send the schedules, fees, equipment requirements, and how to get started.") : ""),
  }));
  const [submitted, setSubmitted] = useState(false);

  const submitMutation = trpc.admissions.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success(nativeCopy("Message sent! We'll be in touch within 24 hours."));
    },
    onError: () => {
      toast.error(nativeCopy("Something went wrong. Please try again or email us directly."));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    const [firstName, ...rest] = form.name.split(" ");
    submitMutation.mutate({
      studentFirstName: firstName || form.name,
      studentLastName: rest.join(" ") || "—",
      parentName: form.name,
      parentEmail: form.email,
      parentPhone: form.phone,
      inquiryType: "contact_form",
      message: `[${form.subject}] ${form.message}`,
      entryPoint: isSkateboardInquiry ? "skateboard_academy" : licenseInquiry ? "edtech_license" : "contact_page",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900">
      <NavBar />

      {/* Hero */}
      <section className="relative pt-24 lg:pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-teal-500 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded-full px-4 py-2 text-sm font-semibold mb-6">
              <Mail className="w-4 h-4" /> {nativeCopy(" Get in Touch ")}</div>
            <h1 className="text-5xl lg:text-6xl font-black text-white mb-6">
              {nativeCopy(" Let's Start Your")}{" "}
              <span className="bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
                {nativeCopy(" Journey ")}</span>
            </h1>
            <p className="text-white/60 text-xl max-w-2xl mx-auto">
              {nativeCopy(" Our Admissions Advisors are ready to answer your questions and guide your family through the enrollment process. ")}</p>
          </motion.div>
        </div>
      </section>

      {isSkateboardInquiry && <div className="notranslate mx-auto mb-8 max-w-6xl px-4" translate="no" lang={language}>
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5 text-slate-900">
          <h2 className="font-bold">{language === "es" ? "Academia de Skate × NIIK Skate" : "Skateboard Academy × NIIK Skate"}</h2>
          <p className="mt-2 text-sm leading-6">{language === "es" ? "Pregunta por las sesiones de viernes y sábados abiertas al público en Conkal / Mérida. Esta consulta no requiere solicitar inscripción escolar de tiempo completo." : "Ask about Friday and Saturday public sessions in Conkal / Mérida. You do not need to apply for full-time school enrollment to make this inquiry."}</p>
          <a className="mt-2 inline-block text-sm font-semibold text-emerald-900 underline" href="/skateboard-academy">{language === "es" ? "Volver a la Academia de Skate" : "Back to Skateboard Academy"}</a>
        </div>
      </div>}

      {licenseInquiry && <div className="notranslate mx-auto mb-8 max-w-6xl px-4" translate="no" lang={language}>
        <div className="rounded-2xl border border-teal-200 bg-teal-50 p-5 text-slate-900">
          <h2 className="font-bold">{language === "es" ? "Licencias de software educativo para homeschool" : "Learning-software licenses for homeschool"}</h2>
          <p className="mt-2 text-sm leading-6">{language === "es" ? "Tu consulta ya indica el software y la modalidad de licencia que elegiste. Nuestro equipo confirmará el precio, la cobertura y la activación antes de cualquier pago. No necesitas solicitar inscripción escolar para consultar." : "Your inquiry already includes the software and license option you selected. Our team will confirm pricing, coverage and activation before any payment. You do not need to apply for school enrollment to inquire."}</p>
          <a className="mt-2 inline-block text-sm font-semibold text-emerald-900 underline" href="/learning-software">{language === "es" ? "Volver al software educativo" : "Back to learning software"}</a>
        </div>
      </div>}

      {/* Main Content */}
      <section className="pb-24 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-10">

          {/* Left: Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Direct Contact */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-white font-black text-lg mb-5">{nativeCopy("Direct Contact")}</h3>
              <div className="space-y-4">
                <a href="mailto:admissions@universaloneacademy.com" className="flex items-center gap-3 text-white/70 hover:text-teal-400 transition-colors group">
                  <div className="w-9 h-9 bg-teal-500/20 rounded-xl flex items-center justify-center group-hover:bg-teal-500/30 transition-colors">
                    <Mail className="w-4 h-4 text-teal-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-white/40 uppercase tracking-wider">{nativeCopy("Email")}</div>
                    <div className="break-all text-sm font-semibold">admissions@universaloneacademy.com</div>
                  </div>
                </a>
                <a href="tel:+529901014135" className="flex items-center gap-3 text-white/70 hover:text-teal-400 transition-colors group">
                  <div className="w-9 h-9 bg-teal-500/20 rounded-xl flex items-center justify-center group-hover:bg-teal-500/30 transition-colors">
                    <Phone className="w-4 h-4 text-teal-400" />
                  </div>
                  <div>
                    <div className="text-xs text-white/40 uppercase tracking-wider">{nativeCopy("Phone")}</div>
                    <div className="text-sm font-semibold">990 101 4135</div>
                  </div>
                </a>
                <a href="https://maps.google.com/?q=Calle+18+101,+97345+Conkal,+Yucatán,+Mexico" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-white/70 hover:text-teal-400 transition-colors group">
                  <div className="w-9 h-9 bg-teal-500/20 rounded-xl flex items-center justify-center group-hover:bg-teal-500/30 transition-colors">
                    <MapPin className="w-4 h-4 text-teal-400" />
                  </div>
                  <div>
                    <div className="text-xs text-white/40 uppercase tracking-wider">{nativeCopy("Address")}</div>
                    <div className="text-sm font-semibold">{nativeCopy("Calle 18 101, 97345 Conkal, Yucatán")}</div>
                    <div className="text-xs text-white/40">{nativeCopy("13 km from Mérida · Open Mon–Fri 8AM–5PM")}</div>
                  </div>
                </a>
                <a href="https://universaloneacademy.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-white/70 hover:text-teal-400 transition-colors group">
                  <div className="w-9 h-9 bg-teal-500/20 rounded-xl flex items-center justify-center group-hover:bg-teal-500/30 transition-colors">
                    <Globe className="w-4 h-4 text-teal-400" />
                  </div>
                  <div>
                    <div className="text-xs text-white/40 uppercase tracking-wider">{nativeCopy("Website")}</div>
                    <div className="text-sm font-semibold">{nativeCopy("universaloneacademy.com")}</div>
                  </div>
                </a>
              </div>
            </div>

            {/* Social */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-white font-black text-lg mb-4">{nativeCopy("Follow Us")}</h3>
              <div className="flex gap-3">
                {[
                  { icon: Facebook, label: "Facebook", href: "https://facebook.com/universaloneacademy", color: "bg-blue-600/20 text-blue-400" },
                  { icon: Instagram, label: "Instagram", href: "https://instagram.com/universaloneacademy", color: "bg-pink-600/20 text-pink-400" },
                ].map(s => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center gap-2 px-4 py-2.5 ${s.color} rounded-xl text-sm font-semibold hover:opacity-80 transition-opacity`}
                  >
                    <s.icon className="w-4 h-4" />
                    {s.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Global Campuses */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-white font-black text-lg mb-4">{nativeCopy("Global Campuses")}</h3>
              <div className="space-y-3">
                {CAMPUSES.map(c => (
                  <div key={c.city} className="flex items-start gap-3">
                    <span className="text-2xl flex-shrink-0">{c.flag}</span>
                    <div>
                      <div className="text-white font-bold text-sm">{c.city}, {nativeCopy(c.country)}</div>
                      <div className="text-white/40 text-xs">{nativeCopy(c.address)}</div>
                      <div className="text-teal-400 text-xs font-semibold mt-0.5">{nativeCopy(c.currency)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right: Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3"
          >
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">✅</div>
                  <h3 className="text-white font-black text-2xl mb-3">{nativeCopy("Message Received!")}</h3>
                  <p className="text-white/60 mb-6">
                    {nativeCopy(" Thank you for reaching out. Our Admissions Advisor will contact you within 24 hours. ")}</p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <a href={isSkateboardInquiry ? "/skateboard-academy" : "/apply"}>
                      <Button className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-bold">
                        {isSkateboardInquiry ? (language === "es" ? "Volver a la Academia de Skate" : "Back to Skateboard Academy") : "Start Full Application"} <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </a>
                    <a href={isSkateboardInquiry ? "/#programs" : "/portal"}>
                      <Button variant="outline" className="border-white/20 text-white/70 hover:text-white bg-transparent">
                        {isSkateboardInquiry ? (language === "es" ? "Explora nuestros programas" : "Explore our programs") : "Track Your Application"}
                      </Button>
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-white font-black text-2xl mb-2">{nativeCopy("Send Us a Message")}</h2>
                  <p className="text-white/50 text-sm mb-6">{nativeCopy("Fill out the form and an Admissions Advisor will respond within 24 hours.")}</p>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-white/70 text-sm mb-1.5 block">{nativeCopy("Full Name *")}</Label>
                        <Input
                          value={form.name}
                          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                          placeholder={nativeCopy("Your full name")}
                          className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-white/70 text-sm mb-1.5 block">{nativeCopy("Email Address *")}</Label>
                        <Input
                          type="email"
                          value={form.email}
                          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                          placeholder="your@email.com"
                          className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-white/70 text-sm mb-1.5 block">{nativeCopy("Phone Number")}</Label>
                        <Input
                          value={form.phone}
                          onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                          placeholder="+1 (555) 000-0000"
                          className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                        />
                      </div>
                      <div>
                        <Label className="text-white/70 text-sm mb-1.5 block">{nativeCopy("Subject")}</Label>
                        <Input
                          value={form.subject}
                          onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                          placeholder={nativeCopy("e.g. Admissions Inquiry")}
                          className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-white/70 text-sm mb-1.5 block">{nativeCopy("Message *")}</Label>
                      <Textarea
                        value={form.message}
                        onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                        placeholder={nativeCopy("Tell us about your child, which program interests you, and any questions you have...")}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/30 min-h-[140px] resize-none"
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={submitMutation.isPending}
                      className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold py-3 text-base"
                    >
                      {submitMutation.isPending ? (
                        <span className="flex items-center gap-2"><span className="animate-spin">⏳</span> {nativeCopy(" Sending...")}</span>
                      ) : (
                        <span className="flex items-center gap-2"><Mail className="w-4 h-4" /> {nativeCopy(" Send Message")}</span>
                      )}
                    </Button>
                    <p className="text-white/30 text-xs text-center">
                      {nativeCopy(" By submitting, you agree to be contacted by our Admissions team. We respect your privacy. ")}</p>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <div className="container pb-12"><ParentStoryQuestions dark /></div>

      {/* Footer CTA */}
      <section className="border-t border-white/10 py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-white font-black text-2xl mb-3">{nativeCopy("Ready to Begin?")}</h3>
          <p className="text-white/50 mb-6">{nativeCopy("Submit a full application and receive your personalized scholarship award letter.")}</p>
          <a href="/apply">
            <Button size="lg" className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-bold shadow-lg hover:shadow-teal-500/30 transition-all">
              {nativeCopy(" Start Full Application ")}<ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </a>
        </div>
      </section>
      <Footer />
    </div>
  );
}
