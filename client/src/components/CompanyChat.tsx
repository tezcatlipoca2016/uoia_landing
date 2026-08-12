import { AIChatBox, type Message } from "@/components/AIChatBox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { buildTourBookingUrl, isValidTourEmail } from "@shared/chatTour";
import { Bot, Calendar, ChevronDown, Mail, MessageCircle, Minus, ShieldCheck, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";

export const UOIA_GUIDE_QUICK_REPLIES = [
  "How do I apply?",
  "Tell me about the ESL & STEAM International Program.",
  "How do I schedule a campus tour?",
  "Tell me about the LIOTA Polyglot Program.",
];

export default function CompanyChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tourEmail, setTourEmail] = useState("");
  const [tourDate, setTourDate] = useState("");
  const [tourTime, setTourTime] = useState("10:00");
  const [showWelcome, setShowWelcome] = useState(false);
  const [isWidgetHidden, setIsWidgetHidden] = useState(false);

  useEffect(() => {
    const dismissed = window.localStorage.getItem("uoia-guide-esl-welcome-dismissed");
    setShowWelcome(!dismissed);
  }, []);

  const dismissWelcome = () => {
    window.localStorage.setItem("uoia-guide-esl-welcome-dismissed", "true");
    setShowWelcome(false);
  };
  const chat = trpc.companyChat.ask.useMutation({
    onSuccess: ({ answer }) => setMessages((current) => [...current, { role: "assistant", content: answer }]),
    onError: () => setMessages((current) => [...current, { role: "assistant", content: "I’m temporarily unavailable. Please use [Contact UOIA](/contact) to reach Admissions directly." }]),
  });

  const sendMessage = (content: string) => {
    if (chat.isPending) return;
    const nextMessages = [...messages, { role: "user" as const, content }];
    setMessages(nextMessages);
    chat.mutate({ messages: nextMessages.slice(-8).map(({ role, content: messageContent }) => ({ role: role as "user" | "assistant", content: messageContent })) });
  };

  const wantsTour = messages.some((message) => message.role === "user" && /\b(tour|visit|campus)\b/i.test(message.content));
  const startTourBooking = () => {
    const normalizedEmail = tourEmail.trim();
    if (!isValidTourEmail(normalizedEmail) || !tourDate) return;
    window.location.href = buildTourBookingUrl({ email: normalizedEmail, date: tourDate, time: tourTime });
  };
  const hideWidget = () => { setIsOpen(false); setIsWidgetHidden(true); };

  if (isWidgetHidden) {
    return (
      <div className="fixed bottom-5 right-5 z-[70] sm:bottom-6 sm:right-6">
        <Button onClick={() => setIsWidgetHidden(false)} size="icon" className="h-11 w-11 rounded-full bg-teal-700 text-white shadow-xl shadow-slate-950/25 hover:bg-teal-800" aria-label="Show UOIA Guide" title="Show UOIA Guide"><MessageCircle className="h-5 w-5" /></Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {showWelcome && !isOpen && (
        <aside className="w-[calc(100vw-3rem)] max-w-sm rounded-2xl border border-teal-100 bg-white p-4 shadow-xl shadow-slate-950/15" aria-label="New program announcement">
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-teal-600 to-[#c1121f] text-white"><Sparkles className="h-4 w-4" /></div>
            <div className="min-w-0 flex-1"><p className="text-sm font-black text-slate-900">New: ESL & STEAM International Program</p><p className="mt-1 text-xs leading-relaxed text-slate-600">Explore five months of coach training in Mérida and an eligibility-gated U.S. residency.</p></div>
            <button onClick={dismissWelcome} className="text-slate-400 transition hover:text-slate-700" aria-label="Dismiss program announcement"><X className="h-4 w-4" /></button>
          </div>
          <div className="mt-3 flex items-center gap-3"><button onClick={() => { dismissWelcome(); setIsOpen(true); sendMessage("Tell me about the ESL & STEAM International Program."); }} className="text-xs font-bold text-teal-700 hover:text-teal-900">Ask about the program →</button><a href="/apply" className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-black text-white transition hover:bg-teal-800">Apply Now</a></div>
        </aside>
      )}
      {isOpen && (
        <section className="w-[calc(100vw-2.5rem)] max-w-[25rem] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/25">
          <header className="flex items-start justify-between gap-3 bg-gradient-to-r from-[#083344] via-teal-700 to-[#c1121f] px-5 py-4 text-white">
            <div className="flex gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/15"><Bot className="h-5 w-5" /></div><div><h2 className="font-black leading-tight">Ask UOIA Guide</h2><p className="mt-0.5 text-xs text-white/75">Programs, visits, admissions & LIOTA</p></div></div>
            <Button aria-label="Minimize and hide UOIA Guide" title="Minimize chat" variant="ghost" size="icon" onClick={hideWidget} className="h-8 w-8 text-white hover:bg-white/15 hover:text-white"><Minus className="h-4 w-4" /></Button>
          </header>
          <div className="px-4 pt-3 text-xs leading-relaxed text-slate-500">General public information only. Please do not share private documents, passwords, payment details, or application records.</div>
          <AIChatBox messages={messages} onSendMessage={sendMessage} isLoading={chat.isPending} height={wantsTour ? "19rem" : "31rem"} className="border-0 shadow-none" placeholder="Ask about UOIA..." emptyStateMessage="How can UOIA help you today?" suggestedPrompts={UOIA_GUIDE_QUICK_REPLIES} />
          {wantsTour && (
            <div className="border-t border-teal-100 bg-teal-50/70 p-4">
              <div className="flex gap-2"><Calendar className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" /><div><p className="text-xs font-black text-slate-800">Ready to request a visit?</p><p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">Optionally enter your email to unlock the visit date and time picker. These details only prefill the booking form.</p></div></div>
              <div className="mt-3"><Input type="email" value={tourEmail} onChange={(event) => setTourEmail(event.target.value)} placeholder="you@example.com" aria-label="Email for visit booking" className="h-9 bg-white text-sm" /></div>
              {isValidTourEmail(tourEmail) && <div className="mt-2 grid grid-cols-2 gap-2"><Input type="date" min={new Date().toISOString().slice(0, 10)} value={tourDate} onChange={(event) => setTourDate(event.target.value)} aria-label="Preferred visit date" className="h-9 bg-white text-sm" /><Input type="time" value={tourTime} onChange={(event) => setTourTime(event.target.value)} aria-label="Preferred visit time" className="h-9 bg-white text-sm" /></div>}
              <Button size="sm" onClick={startTourBooking} disabled={!isValidTourEmail(tourEmail) || !tourDate} className="mt-2 h-9 w-full bg-teal-700 px-3 hover:bg-teal-800"><Mail className="mr-1 h-3.5 w-3.5" />Continue to Visit Booking</Button>
            </div>
          )}
          <div className="flex items-center gap-1.5 border-t bg-slate-50 px-4 py-2 text-[11px] text-slate-500"><ShieldCheck className="h-3.5 w-3.5 text-teal-700" /> The guide cannot access private student or staff records.</div>
        </section>
      )}
      <Button onClick={() => setIsOpen((open) => !open)} className="h-14 rounded-full bg-gradient-to-r from-teal-600 to-[#c1121f] px-5 font-black text-white shadow-xl shadow-slate-950/25 hover:from-teal-700 hover:to-[#9d0208]" aria-expanded={isOpen} aria-label={isOpen ? "Minimize UOIA Guide chat" : "Open UOIA Guide chat"}>
        {isOpen ? <ChevronDown className="mr-2 h-5 w-5" /> : <MessageCircle className="mr-2 h-5 w-5" />}{isOpen ? "Minimize" : "Ask UOIA"}
      </Button>
    </div>
  );
}
