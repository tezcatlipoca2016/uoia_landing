import { useSearch, Link } from "wouter";
import { CheckCircle, Clock, ShieldCheck } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";

export default function SoftwareLicenseConfirmation() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const search = useSearch();
  const sessionId = new URLSearchParams(search).get("session_id") ?? "";
  const status = trpc.edTechLicenses.paymentStatus.useQuery({ sessionId }, { enabled: /^cs_(test_|live_)?[A-Za-z0-9]+$/.test(sessionId), retry: false });
  const paid = status.data?.paid === true;
  const isTest = status.data && !status.data.liveMode;
  const Icon = paid ? CheckCircle : Clock;
  return <div className="min-h-screen bg-[#f8f5ec] text-emerald-950"><NavBar /><main lang={language} translate="no" className="notranslate mx-auto max-w-2xl px-5 pb-20 pt-32">
    <Icon className="h-14 w-14 text-emerald-800" aria-hidden="true" />
    <h1 className="mt-5 text-3xl font-black leading-tight">{status.isLoading && sessionId ? (isSpanish ? "Verificando tu pago…" : "Checking your payment…") : paid ? (isTest ? (isSpanish ? "Pago de prueba confirmado" : "Test payment confirmed") : (isSpanish ? "Pago de licencia confirmado" : "License payment confirmed")) : (isSpanish ? "Tu licencia aún no está confirmada" : "Your license is not confirmed yet")}</h1>
    <p className="mt-5 text-base leading-8">{paid ? (isTest ? (isSpanish ? "Stripe confirmó una compra de prueba. No se cobró dinero real ni se activará una licencia real." : "Stripe confirmed a test purchase. No real money was charged and no real license will be activated.") : (isSpanish ? "Stripe confirmó tu pago. Nuestro equipo coordinará la activación y te contactará por el correo que proporcionaste en el pago. El pago no crea automáticamente cuentas en las plataformas." : "Stripe confirmed your payment. Our team will coordinate activation and contact you at the email provided at checkout. Payment does not automatically create accounts on the platforms.")) : (status.error ? (isSpanish ? "No pudimos verificar este pago. Contacta al equipo con tu confirmación de Stripe antes de realizar otro pago." : "We could not verify this payment. Contact the team with your Stripe confirmation before making another payment.") : (isSpanish ? "El pago debe confirmarse con Stripe antes de que el equipo pueda activar tu acceso. No se concede acceso solo por abrir esta página." : "Payment must be confirmed with Stripe before the team can activate access. Opening this page alone does not grant access."))}</p>
    {status.data && <section className="mt-7 rounded-3xl border border-emerald-900/10 bg-white p-6"><h2 className="text-xl font-bold">{status.data.productTitle}</h2><p className="mt-3 text-sm leading-7">{isSpanish ? `${status.data.durationMonths} meses · ${status.data.seatCount === 1 ? "1 estudiante" : "Hasta 4 estudiantes del mismo hogar"}` : `${status.data.durationMonths} months · ${status.data.seatCount === 1 ? "1 learner" : "Up to 4 learners in the same household"}`}</p><p className="mt-3 flex items-start gap-2 text-sm leading-7"><ShieldCheck className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />{isSpanish ? "Compra de software, no inscripción escolar. Sin renovación automática." : "Software purchase, not school enrollment. No automatic renewal."}</p></section>}
    <div className="mt-7 flex flex-wrap gap-3"><Link href="/learning-software" className="inline-flex min-h-12 items-center rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white hover:bg-emerald-900">{isSpanish ? "Volver a las licencias" : "Back to licenses"}</Link><Link href="/contact?program=edtech-license" className="inline-flex min-h-12 items-center rounded-xl border border-emerald-800 bg-white px-5 py-3 font-bold text-emerald-900">{isSpanish ? "Contactar al equipo" : "Contact the team"}</Link></div>
  </main><Footer /></div>;
}
