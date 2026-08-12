import { AIChatBox, type Message } from "@/components/AIChatBox";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Bot, ChevronDown, MessageCircle, ShieldCheck, X } from "lucide-react";
import { useState } from "react";

const SUGGESTED_QUESTIONS = [
  "What programs does UOIA offer?",
  "How do I schedule a campus visit?",
  "How does the Coach Training residency work?",
  "Tell me about the LIOTA Polyglot Program.",
];

export default function CompanyChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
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

  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {isOpen && (
        <section className="w-[calc(100vw-2.5rem)] max-w-[25rem] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/25">
          <header className="flex items-start justify-between gap-3 bg-gradient-to-r from-[#083344] via-teal-700 to-[#c1121f] px-5 py-4 text-white">
            <div className="flex gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/15"><Bot className="h-5 w-5" /></div><div><h2 className="font-black leading-tight">Ask UOIA Guide</h2><p className="mt-0.5 text-xs text-white/75">Programs, visits, admissions & LIOTA</p></div></div>
            <Button aria-label="Close chat" variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8 text-white hover:bg-white/15 hover:text-white"><X className="h-4 w-4" /></Button>
          </header>
          <div className="px-4 pt-3 text-xs leading-relaxed text-slate-500">General public information only. Please do not share private documents, passwords, payment details, or application records.</div>
          <AIChatBox messages={messages} onSendMessage={sendMessage} isLoading={chat.isPending} height="31rem" className="border-0 shadow-none" placeholder="Ask about UOIA..." emptyStateMessage="How can UOIA help you today?" suggestedPrompts={SUGGESTED_QUESTIONS} />
          <div className="flex items-center gap-1.5 border-t bg-slate-50 px-4 py-2 text-[11px] text-slate-500"><ShieldCheck className="h-3.5 w-3.5 text-teal-700" /> The guide cannot access private student or staff records.</div>
        </section>
      )}
      <Button onClick={() => setIsOpen((open) => !open)} className="h-14 rounded-full bg-gradient-to-r from-teal-600 to-[#c1121f] px-5 font-black text-white shadow-xl shadow-slate-950/25 hover:from-teal-700 hover:to-[#9d0208]" aria-expanded={isOpen} aria-label={isOpen ? "Minimize UOIA Guide chat" : "Open UOIA Guide chat"}>
        {isOpen ? <ChevronDown className="mr-2 h-5 w-5" /> : <MessageCircle className="mr-2 h-5 w-5" />}{isOpen ? "Minimize" : "Ask UOIA"}
      </Button>
    </div>
  );
}
