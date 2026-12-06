import { AIChatBox, type Message } from "@/components/AIChatBox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import type { ChatLanguage } from "@shared/chatLanguage";
import { buildTourBookingUrl, isValidTourEmail } from "@shared/chatTour";
import { Bot, Calendar, ChevronDown, Languages, Mail, MessageCircle, Minus, ShieldCheck, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { readOptionalStorage, writeOptionalStorage } from "@/lib/optionalBrowserStorage";

const CHAT_COPY = {
  en: {
    quickReplies: ["Show me parent testimonials.", "Tell me about the AI Academy.", "How do I apply?", "Tell me about the ESL & STEAM International Program.", "How do I schedule a campus tour?", "Tell me about the LIOTA Polyglot Program."],
    newProgram: "New: ESL & STEAM International Program", welcome: "Explore five months of coach training in Mérida and an eligibility-gated U.S. residency.", askProgram: "Ask about the program →", apply: "Apply Now", title: "Ask UOIA Guide", subtitle: "Programs, visits, admissions & LIOTA", privacy: "General public information only. Please do not share private documents, passwords, payment details, or application records.", placeholder: "Ask about UOIA...", empty: "How can UOIA help you today?", typing: "UOIA Guide is typing", ready: "Ready to request a visit?", emailHelp: "Optionally enter your email to unlock the visit date and time picker. These details only prefill the booking form.", email: "Email for visit booking", date: "Preferred visit date", time: "Preferred visit time", continue: "Continue to Visit Booking", records: "The guide cannot access private student or staff records.", show: "Show UOIA Guide", hide: "Minimize and hide UOIA Guide", open: "Open UOIA Guide chat", minimize: "Minimize", ask: "Ask UOIA",
    dismissAnnouncement: "Dismiss program announcement", switchLanguage: "Switch to Spanish",
  },
  es: {
    quickReplies: ["Muéstrame testimonios de familias.", "Cuéntame sobre la Academia de IA.", "¿Cómo solicito admisión?", "Cuéntame sobre el Programa Internacional de ESL y STEAM.", "¿Cómo programo un recorrido por el campus?", "Cuéntame sobre el Programa Políglota de LIOTA."],
    newProgram: "Nuevo: Programa Internacional de ESL y STEAM", welcome: "Conoce cinco meses de formación para entrenadores en Mérida y una residencia supervisada en EE. UU., sujeta a elegibilidad.", askProgram: "Conoce el programa →", apply: "Solicitar admisión", title: "Guía UOIA", subtitle: "Programas, visitas, admisiones y LIOTA", privacy: "Solo información pública general. No compartas documentos privados, contraseñas, datos de pago ni expedientes de solicitud.", placeholder: "Pregunta sobre UOIA...", empty: "¿Cómo puede ayudarte UOIA hoy?", typing: "La Guía UOIA está escribiendo", ready: "¿Listo para solicitar una visita?", emailHelp: "Si lo deseas, ingresa tu correo electrónico para habilitar el selector de fecha y hora de la visita. Estos datos solo se usan para prellenar el formulario de reserva.", email: "Correo electrónico para reservar la visita", date: "Fecha preferida de visita", time: "Hora preferida de visita", continue: "Continuar a la reserva de visita", records: "La guía no puede acceder a expedientes privados de estudiantes ni del personal.", show: "Mostrar Guía UOIA", hide: "Minimizar y ocultar Guía UOIA", open: "Abrir chat de Guía UOIA", minimize: "Minimizar", ask: "Pregunta a UOIA",
    dismissAnnouncement: "Cerrar anuncio del programa", switchLanguage: "Cambiar a inglés",
  },
} as const;

export default function CompanyChat() {
  const { language, switchLanguage } = useLanguage();
  const isSpanish = language === "es";
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tourEmail, setTourEmail] = useState("");
  const [tourDate, setTourDate] = useState("");
  const [tourTime, setTourTime] = useState("10:00");
  const [showWelcome, setShowWelcome] = useState(false);
  const [isWidgetHidden, setIsWidgetHidden] = useState(false);
  const chatLanguage = language as ChatLanguage;

  useEffect(() => {
    const dismissed = readOptionalStorage(`uoia-guide-esl-welcome-dismissed-${chatLanguage}`);
    setShowWelcome(!dismissed);
  }, [chatLanguage]);

  const dismissWelcome = () => {
    writeOptionalStorage(`uoia-guide-esl-welcome-dismissed-${chatLanguage}`, "true");
    setShowWelcome(false);
  };
  const chat = trpc.companyChat.ask.useMutation({
    onSuccess: ({ answer }) => setMessages((current) => [...current, { role: "assistant", content: answer }]),
    onError: () => setMessages((current) => [...current, { role: "assistant", content: chatLanguage === "es" ? "Estoy temporalmente fuera de servicio. Usa [Contacta a UOIA](/contact) para comunicarte directamente con Admisiones." : "I’m temporarily unavailable. Please use [Contact UOIA](/contact) to reach Admissions directly." }]),
  });

  const sendMessage = (content: string) => {
    if (chat.isPending) return;
    const nextMessages = [...messages, { role: "user" as const, content }];
    setMessages(nextMessages);
    chat.mutate({ messages: nextMessages.slice(-8).map(({ role, content: messageContent }) => ({ role: role as "user" | "assistant", content: messageContent })), language: chatLanguage });
  };

  const wantsTour = messages.some((message) => message.role === "user" && /\b(tour|visit|campus)\b/i.test(message.content));
  const startTourBooking = () => {
    const normalizedEmail = tourEmail.trim();
    if (!isValidTourEmail(normalizedEmail) || !tourDate) return;
    window.location.href = buildTourBookingUrl({ email: normalizedEmail, date: tourDate, time: tourTime });
  };
  const hideWidget = () => { setIsOpen(false); setIsWidgetHidden(true); };
  const toggleLanguage = () => {
    const nextLanguage: ChatLanguage = chatLanguage === "en" ? "es" : "en";
    switchLanguage(nextLanguage);
  };
  const copy = isSpanish ? CHAT_COPY.es : CHAT_COPY.en;

  if (isWidgetHidden) {
    return (
      <div data-company-chat className="fixed bottom-5 right-5 z-[70] sm:bottom-6 sm:right-6">
        <Button onClick={() => setIsWidgetHidden(false)} size="icon" className="h-11 w-11 rounded-full bg-teal-700 text-white shadow-xl shadow-slate-950/25 hover:bg-teal-800" aria-label={copy.show} title={copy.show}><MessageCircle className="h-5 w-5" /></Button>
      </div>
    );
  }

  return (
    <div data-company-chat className="fixed bottom-5 right-5 z-[70] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {showWelcome && !isOpen && (
        <aside className="w-[calc(100vw-3rem)] max-w-sm rounded-2xl border border-teal-100 bg-white p-4 shadow-xl shadow-slate-950/15" aria-label={copy.newProgram}>
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-teal-600 to-[#c1121f] text-white"><Sparkles className="h-4 w-4" /></div>
            <div className="min-w-0 flex-1"><p className="text-sm font-black text-slate-900">{copy.newProgram}</p><p className="mt-1 text-xs leading-relaxed text-slate-600">{copy.welcome}</p></div>
            <button onClick={dismissWelcome} className="text-slate-400 transition hover:text-slate-700" aria-label={copy.dismissAnnouncement}><X className="h-4 w-4" /></button>
          </div>
          <div className="mt-3 flex items-center gap-3"><button onClick={() => { dismissWelcome(); setIsOpen(true); sendMessage(copy.quickReplies[1]); }} className="text-xs font-bold text-teal-700 hover:text-teal-900">{copy.askProgram}</button><a href="/apply" className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-black text-white transition hover:bg-teal-800">{copy.apply}</a></div>
        </aside>
      )}
      {isOpen && (
        <section className="w-[calc(100vw-2.5rem)] max-w-[25rem] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/25">
          <header className="flex items-start justify-between gap-3 bg-gradient-to-r from-[#083344] via-teal-700 to-[#c1121f] px-5 py-4 text-white">
            <div className="flex gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/15"><Bot className="h-5 w-5" /></div><div><h2 className="font-black leading-tight">{copy.title}</h2><p className="mt-0.5 text-xs text-white/75">{copy.subtitle}</p></div></div>
            <div className="flex items-center gap-1"><Button aria-label={copy.switchLanguage} title={isSpanish ? "English" : "Español"} variant="ghost" size="sm" onClick={toggleLanguage} className="h-8 px-2 text-xs font-black text-white hover:bg-white/15 hover:text-white"><Languages className="mr-1 h-3.5 w-3.5" />{isSpanish ? "EN" : "ES"}</Button><Button aria-label={copy.hide} title={copy.minimize} variant="ghost" size="icon" onClick={hideWidget} className="h-8 w-8 text-white hover:bg-white/15 hover:text-white"><Minus className="h-4 w-4" /></Button></div>
          </header>
          <div className="px-4 pt-3 text-xs leading-relaxed text-slate-500">{copy.privacy}</div>
          <AIChatBox messages={messages} onSendMessage={sendMessage} isLoading={chat.isPending} height={wantsTour ? "19rem" : "31rem"} className="border-0 shadow-none" placeholder={copy.placeholder} emptyStateMessage={copy.empty} suggestedPrompts={[...copy.quickReplies]} typingLabel={copy.typing} />
          {wantsTour && (
            <div className="border-t border-teal-100 bg-teal-50/70 p-4">
              <div className="flex gap-2"><Calendar className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" /><div><p className="text-xs font-black text-slate-800">{copy.ready}</p><p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">{copy.emailHelp}</p></div></div>
              <div className="mt-3"><Input type="email" value={tourEmail} onChange={(event) => setTourEmail(event.target.value)} placeholder="you@example.com" aria-label={copy.email} className="h-9 bg-white text-sm" /></div>
              {isValidTourEmail(tourEmail) && <div className="mt-2 grid grid-cols-2 gap-2"><Input type="date" min={new Date().toISOString().slice(0, 10)} value={tourDate} onChange={(event) => setTourDate(event.target.value)} aria-label={copy.date} className="h-9 bg-white text-sm" /><Input type="time" value={tourTime} onChange={(event) => setTourTime(event.target.value)} aria-label={copy.time} className="h-9 bg-white text-sm" /></div>}
              <Button size="sm" onClick={startTourBooking} disabled={!isValidTourEmail(tourEmail) || !tourDate} className="mt-2 h-9 w-full bg-teal-700 px-3 hover:bg-teal-800"><Mail className="mr-1 h-3.5 w-3.5" />{copy.continue}</Button>
            </div>
          )}
          <div className="flex items-center gap-1.5 border-t bg-slate-50 px-4 py-2 text-[11px] text-slate-500"><ShieldCheck className="h-3.5 w-3.5 text-teal-700" /> {copy.records}</div>
        </section>
      )}
      <Button onClick={() => setIsOpen((open) => !open)} className="h-14 rounded-full bg-gradient-to-r from-teal-600 to-[#c1121f] px-5 font-black text-white shadow-xl shadow-slate-950/25 hover:from-teal-700 hover:to-[#9d0208]" aria-expanded={isOpen} aria-label={isOpen ? copy.minimize : copy.open}>
        {isOpen ? <ChevronDown className="mr-2 h-5 w-5" /> : <MessageCircle className="mr-2 h-5 w-5" />}{isOpen ? copy.minimize : copy.ask}
      </Button>
    </div>
  );
}
