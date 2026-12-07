import { useId, useState } from "react";
import { Mail, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { writeOptionalStorage } from "@/lib/optionalBrowserStorage";

const STORAGE_KEY = "uoia_newsletter_dismissed";

/** The legacy App mount is deliberately inert: newsletter is now opt-in, inline. */
export default function NewsletterPopup({ inline = false }: { inline?: boolean }) {
  return inline ? <InlineNewsletter /> : null;
}

export function InlineNewsletter() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(false);
  const subscribeMutation = trpc.newsletter.subscribe.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      writeOptionalStorage(STORAGE_KEY, "subscribed");
    },
    onError: () => setError(true),
  });
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || subscribeMutation.isPending) return;
    setError(false);
    subscribeMutation.mutate({ email: email.trim() });
  };

  return <section className="public-inline-newsletter" lang={language} translate="no" aria-labelledby={`${emailId}-heading`}>
    <div><p className="public-eyebrow"><Mail aria-hidden="true" className="h-4 w-4" />{isSpanish ? "Noticias de nuestra comunidad" : "Community updates"}</p>
      <h2 id={`${emailId}-heading`}>{isSpanish ? "Mantente al día con UOIA" : "Stay in the loop with UOIA"}</h2>
      <p>{isSpanish ? "Recibe noticias del campus, eventos y novedades de admisiones. Suscribirte es opcional y no forma parte de tu solicitud." : "Get campus news, events, and admissions updates. Subscribing is optional and is not part of applying."}</p>
    </div>
    {submitted ? <p role="status">{isSpanish ? "Gracias por suscribirte a las novedades de UOIA." : "Thank you for subscribing to UOIA updates."}</p> : <form onSubmit={handleSubmit}>
      <label htmlFor={emailId}>{isSpanish ? "Correo electrónico" : "Email address"}</label>
      <div className="public-newsletter-controls"><Input id={emailId} type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required aria-describedby={`${emailId}-help${error ? ` ${emailId}-error` : ""}`} aria-invalid={error || undefined} />
        <Button type="submit" disabled={subscribeMutation.isPending}>{subscribeMutation.isPending ? (isSpanish ? "Suscribiendo…" : "Subscribing…") : (isSpanish ? "Suscribirme" : "Subscribe")}<ArrowRight aria-hidden="true" className="h-4 w-4" /></Button></div>
      <p id={`${emailId}-help`} className="public-newsletter-help">{isSpanish ? "Puedes cancelar tu suscripción cuando quieras." : "Unsubscribe at any time."} <a href="/privacy">{isSpanish ? "Aviso de privacidad" : "Privacy policy"}</a></p>
      {error && <p id={`${emailId}-error`} role="alert">{isSpanish ? "No fue posible suscribirte. Inténtalo de nuevo." : "We could not subscribe you. Please try again."}</p>}
    </form>}
  </section>;
}
