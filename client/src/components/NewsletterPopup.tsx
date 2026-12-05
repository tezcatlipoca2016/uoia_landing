import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { readOptionalStorage, writeOptionalStorage } from "@/lib/optionalBrowserStorage";

const STORAGE_KEY = "uoia_newsletter_dismissed";
const DELAY_MS = 25000; // 25 seconds

export default function NewsletterPopup() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const subscribeMutation = trpc.newsletter.subscribe.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      writeOptionalStorage(STORAGE_KEY, "subscribed");
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || (isSpanish ? "Ocurrió un error. Inténtalo de nuevo." : "Something went wrong. Please try again."));
    },
  });

  useEffect(() => {
    // Don't show if already dismissed or subscribed
    const stored = readOptionalStorage(STORAGE_KEY);
    if (stored) return;

    const timer = setTimeout(() => {
      setVisible(true);
    }, DELAY_MS);

    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    writeOptionalStorage(STORAGE_KEY, "dismissed");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    subscribeMutation.mutate({ email: email.trim() });
  };

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
            onClick={handleDismiss}
          />

          {/* Popup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 40 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="fixed inset-0 flex items-center justify-center z-[9999] px-4 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-md bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 border border-teal-500/30 rounded-3xl shadow-2xl shadow-teal-900/40 overflow-hidden">
              {/* Top accent bar */}
              <div className="h-1 w-full bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400" />

              <div className="p-8 relative">
                {/* Close button */}
                <button
                  onClick={handleDismiss}
                  className="absolute top-4 right-4 text-white/40 hover:text-white/80 transition-colors"
                  aria-label={isSpanish ? "Cerrar" : "Close"}
                >
                  <X className="w-5 h-5" />
                </button>

                {!submitted ? (
                  <>
                    {/* Icon */}
                    <div className="flex justify-center mb-5">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-teal-500/30">
                        <Mail className="w-8 h-8 text-white" />
                      </div>
                    </div>

                    {/* Heading */}
                    <div className="text-center mb-6">
                      <div className="flex items-center justify-center gap-1.5 mb-2">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">
                          {isSpanish ? "Mantente al día" : "Stay in the Loop"}
                        </span>
                        <Sparkles className="w-4 h-4 text-amber-400" />
                      </div>
                      <h2 className="text-white text-2xl font-black leading-tight mb-2">
                        {isSpanish ? "Únete a la comunidad UOIA" : "Join the UOIA Community"}
                      </h2>
                      <p className="text-white/60 text-sm leading-relaxed">
                        {isSpanish
                          ? "Recibe información sobre admisiones, becas, eventos STEAM y noticias del campus directamente en tu correo."
                          : "Get updates on admissions, scholarships, STEAM events, and campus news delivered straight to your inbox."}
                      </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-3">
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={isSpanish ? "Ingresa tu correo electrónico" : "Enter your email address"}
                        aria-label={isSpanish ? "Correo electrónico" : "Email address"}
                        required
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-xl h-12 text-sm"
                      />
                      <Button
                        type="submit"
                        disabled={subscribeMutation.isPending}
                        className="w-full h-12 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-teal-500/20 transition-all"
                      >
                        {subscribeMutation.isPending ? (
                          <span className="flex items-center gap-2">
                            <span className="animate-spin">⏳</span> {isSpanish ? "Suscribiendo..." : "Subscribing..."}
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            {isSpanish ? "Suscríbete ahora" : "Subscribe Now"} <ArrowRight className="w-4 h-4" />
                          </span>
                        )}
                      </Button>
                    </form>

                    <p className="text-white/30 text-xs text-center mt-4">
                      {isSpanish ? "Sin spam, nunca. Puedes cancelar tu suscripción en cualquier momento." : "No spam, ever. Unsubscribe at any time."}
                    </p>
                  </>
                ) : (
                  /* Success state */
                  <div className="text-center py-4">
                    <div className="flex justify-center mb-5">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                        <span className="text-3xl">🎉</span>
                      </div>
                    </div>
                    <h2 className="text-white text-2xl font-black mb-2">
                      {isSpanish ? "¡Ya estás en la comunidad!" : "You're In!"}
                    </h2>
                    <p className="text-white/60 text-sm leading-relaxed mb-6">
                      {isSpanish
                        ? "Te damos la bienvenida a la comunidad UOIA. Revisa tu correo: pronto recibirás una confirmación y las primeras novedades."
                        : "Welcome to the UOIA community. Check your inbox for a confirmation and your first update soon."}
                    </p>
                    <Button
                      onClick={() => setVisible(false)}
                      className="bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl px-8"
                    >
                      {isSpanish ? "Seguir explorando" : "Continue Exploring"}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
