import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";

const COPY = {
  en: {
    title: "Account security",
    intro: "Authenticator MFA is optional. Sign in again before changing security settings, then return here within five minutes. MFA is not enabled until you confirm a valid code.",
    caution: "This authenticator method helps protect your account but is not phishing-resistant. Never share setup keys or recovery codes. Your password and Google account policy are not changed.",
    loading: "Checking account security…",
    statusError: "We could not check your security settings. Sign in again and return here within five minutes. This does not change your existing MFA settings.",
    login: "Go to staff sign-in",
    beginError: "Unable to start setup. Sign in again, then return here within five minutes. Starting setup does not enable MFA.",
    confirmError: "Unable to confirm setup. Use a current code before setup expires. A failed confirmation does not enable MFA.",
    resetError: "Unable to reset MFA. Sign in again and use a current authenticator code or an unused recovery code.",
    resetDone: "MFA was reset and staff sessions were revoked. Sign in again. You can then enroll a replacement authenticator if you choose.",
    recoveryTitle: "Save these recovery codes now",
    recoveryHelp: "MFA is enabled and previous staff sessions are revoked. Each recovery code works once in place of your authenticator code, together with your password or Google sign-in. These codes are shown only now; we cannot retrieve them later.",
    recoveryWarning: "Keep a secure offline copy before leaving this page. If you lose your authenticator and all recovery codes, there is no automatic email bypass.",
    saved: "I saved my codes — sign in",
    enabled: "MFA enabled",
    resetHelp: "To replace a lost authenticator, sign in using an unused recovery code, then reset here with another unused code. After signing in again, you can enroll a new authenticator.",
    resetLabel: "Current authenticator or unused recovery code",
    codeHelp: "Enter a current 6-digit authenticator code or an unused offline recovery code. Never share this code.",
    reset: "Reset MFA and revoke sessions",
    resetting: "Resetting MFA…",
    enableTitle: "Enable an authenticator",
    begin: "Start optional setup",
    beginning: "Starting setup…",
    setupHelp: "Add this setup key manually in your trusted authenticator app as a time-based (TOTP) account. No external QR-code service is used. Setup expires after ten minutes.",
    setupKey: "Authenticator setup key",
    confirmLabel: "Current 6-digit authenticator code",
    confirmHelp: "Enter the code from your authenticator app to finish setup. MFA stays off until confirmation succeeds.",
    confirm: "Confirm and enable MFA",
    confirming: "Confirming setup…",
    back: "Return to staff workspace",
  },
  es: {
    title: "Seguridad de la cuenta",
    intro: "La autenticación multifactor (MFA) con una app de autenticación es opcional. Antes de cambiar la seguridad, inicia sesión de nuevo y regresa aquí en un plazo de cinco minutos. MFA solo se activa al confirmar un código válido.",
    caution: "Este método ayuda a proteger tu cuenta, pero no es resistente al phishing (suplantación de identidad). Nunca compartas claves de configuración ni códigos de recuperación. No se cambian tu contraseña ni las políticas de tu cuenta de Google.",
    loading: "Consultando la seguridad de la cuenta…",
    statusError: "No pudimos consultar tu configuración de seguridad. Inicia sesión de nuevo y regresa aquí en un plazo de cinco minutos. Esto no cambia tu configuración actual de MFA.",
    login: "Ir al inicio de sesión del personal",
    beginError: "No se pudo iniciar la configuración. Inicia sesión de nuevo y regresa aquí en un plazo de cinco minutos. Iniciar la configuración no activa MFA.",
    confirmError: "No se pudo confirmar la configuración. Usa un código actual antes de que venza. Una confirmación fallida no activa MFA.",
    resetError: "No se pudo restablecer MFA. Inicia sesión de nuevo y usa un código actual de tu app de autenticación o un código de recuperación sin usar.",
    resetDone: "Se restableció MFA y se revocaron las sesiones del personal. Inicia sesión de nuevo. Después puedes configurar otra app de autenticación si lo deseas.",
    recoveryTitle: "Guarda estos códigos de recuperación ahora",
    recoveryHelp: "MFA está activada y se revocaron las sesiones anteriores del personal. Cada código de recuperación sirve una sola vez en lugar del código de tu app de autenticación, junto con tu contraseña o el inicio de sesión con Google. Los códigos solo se muestran ahora; no podremos recuperarlos después.",
    recoveryWarning: "Guarda una copia segura sin conexión antes de salir de esta página. Si pierdes tu app de autenticación y todos los códigos de recuperación, no hay un acceso alternativo automático por correo.",
    saved: "Ya guardé mis códigos — iniciar sesión",
    enabled: "MFA activada",
    resetHelp: "Para reemplazar una app de autenticación perdida, inicia sesión con un código de recuperación sin usar y restablece MFA aquí con otro código sin usar. Después de iniciar sesión de nuevo, puedes configurar una nueva app de autenticación.",
    resetLabel: "Código actual de autenticación o de recuperación sin usar",
    codeHelp: "Ingresa el código actual de 6 dígitos de tu app de autenticación o un código de recuperación sin usar, guardado sin conexión. Nunca compartas este código.",
    reset: "Restablecer MFA y revocar sesiones",
    resetting: "Restableciendo MFA…",
    enableTitle: "Activar una app de autenticación",
    begin: "Iniciar configuración opcional",
    beginning: "Iniciando configuración…",
    setupHelp: "Agrega esta clave manualmente en tu app de autenticación de confianza como una cuenta basada en tiempo (TOTP). No se usa un servicio externo de códigos QR. La configuración vence en diez minutos.",
    setupKey: "Clave de configuración de la app de autenticación",
    confirmLabel: "Código actual de autenticación de 6 dígitos",
    confirmHelp: "Ingresa el código de tu app de autenticación para terminar la configuración. MFA sigue desactivada hasta que se confirme correctamente.",
    confirm: "Confirmar y activar MFA",
    confirming: "Confirmando configuración…",
    back: "Volver al portal del personal",
  },
} as const;

const languageStyle = "border-slate-300! bg-white! [&_svg]:text-teal-700 [&_button]:min-h-11 [&_button]:min-w-11 [&_button[aria-pressed=false]]:text-slate-700 [&_button[aria-pressed=false]:hover]:bg-slate-100 [&_button[aria-pressed=false]:hover]:text-slate-950 [&_button]:focus-visible:outline-teal-700";
const actionStyle = "min-h-11 h-auto whitespace-normal bg-teal-700 text-white hover:bg-teal-800 focus-visible:ring-teal-700";
const linkStyle = "inline-flex min-h-11 items-center rounded px-2 text-teal-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

type SecurityError = "beginError" | "confirmError" | "resetError";

export default function AdminSecurity() {
  const { language } = useLanguage();
  const copy = COPY[language];
  const [code, setCode] = useState("");
  const [error, setError] = useState<SecurityError | null>(null);
  const status = trpc.staffAuth.security.status.useQuery(undefined, { retry: false });
  // Sensitive mutation results stay in memory only, with no inactive cache retention.
  const begin = trpc.staffAuth.security.begin.useMutation({ gcTime: 0, onError: () => setError("beginError") });
  const confirm = trpc.staffAuth.security.confirm.useMutation({
    gcTime: 0,
    onSuccess: () => { setCode(""); begin.reset(); },
    onError: () => setError("confirmError"),
  });
  const reset = trpc.staffAuth.security.reset.useMutation({
    gcTime: 0,
    onSuccess: () => { setCode(""); begin.reset(); confirm.reset(); },
    onError: () => setError("resetError"),
  });
  const clearBegin = begin.reset;
  const clearConfirm = confirm.reset;
  const clearReset = reset.reset;
  useEffect(() => () => {
    clearBegin(); clearConfirm(); clearReset();
  }, [clearBegin, clearConfirm, clearReset]);
  const pending = begin.isPending || confirm.isPending || reset.isPending;

  return <main lang={language === "es" ? "es-MX" : "en"} className="min-h-screen bg-slate-50 text-slate-900">
    <div className="mx-auto max-w-2xl space-y-6 px-5 py-8 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">{copy.title}</h1>
        <LanguageSwitcher className={languageStyle} />
      </header>
      <p className="leading-relaxed text-slate-700">{copy.intro}</p>
      <p className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm leading-relaxed text-slate-700">{copy.caution}</p>
      {error && <p id="security-error" role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">{copy[error]}</p>}
      {reset.isSuccess ? <section className="space-y-4">
        <p role="status">{copy.resetDone}</p>
        <a className={linkStyle} href="/admin/login">{copy.login}</a>
      </section> : confirm.data ? <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5" aria-labelledby="recovery-heading">
        <h2 id="recovery-heading" className="text-xl font-bold">{copy.recoveryTitle}</h2>
        <p role="status">{copy.recoveryHelp}</p>
        <p>{copy.recoveryWarning}</p>
        <ul className="grid gap-2 font-mono sm:grid-cols-2" translate="no">{confirm.data.recoveryCodes.map(value => <li className="break-all rounded border border-slate-200 bg-slate-50 p-2 select-all" key={value}>{value}</li>)}</ul>
        <Button className={actionStyle} onClick={() => { begin.reset(); confirm.reset(); reset.reset(); window.location.replace("/admin/login"); }}>{copy.saved}</Button>
      </section> : status.error ? <section className="space-y-2">
        <p role="alert">{copy.statusError}</p>
        <a className={linkStyle} href="/admin/login">{copy.login}</a>
      </section> : status.isLoading ? <p role="status">{copy.loading}</p> : status.data?.enabled ? <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5" aria-labelledby="reset-heading">
        <h2 id="reset-heading" className="text-xl font-bold">{copy.enabled}</h2>
        <p id="security-reset-help">{copy.resetHelp}</p>
        <form className="space-y-4" aria-busy={pending} onSubmit={event => { event.preventDefault(); if (pending || !code.trim()) return; setError(null); reset.mutate({ code: code.trim() }); }}>
          <Label htmlFor="security-reset" className="leading-relaxed">{copy.resetLabel}</Label>
          <Input id="security-reset" className="min-h-11 bg-white border-slate-300 text-slate-950" value={code} onChange={e => setCode(e.target.value)} autoComplete="one-time-code" autoCapitalize="none" spellCheck={false} maxLength={64} disabled={pending} aria-describedby={`security-reset-help security-code-help${error ? " security-error" : ""}`} />
          <p id="security-code-help" className="text-sm text-slate-600">{copy.codeHelp}</p>
          <Button className={actionStyle} type="submit" disabled={pending || !code.trim()}>{reset.isPending ? copy.resetting : copy.reset}</Button>
        </form>
      </section> : status.data && <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5" aria-labelledby="setup-heading">
        <h2 id="setup-heading" className="text-xl font-bold">{copy.enableTitle}</h2>
        {!begin.data ? <Button className={actionStyle} disabled={pending} onClick={() => { setError(null); begin.mutate(); }}>{begin.isPending ? copy.beginning : copy.begin}</Button> : <>
          <p id="security-setup-help">{copy.setupHelp}</p>
          <p id="security-key-label" className="text-sm font-semibold">{copy.setupKey}</p>
          <code aria-labelledby="security-key-label" translate="no" className="block break-all rounded-lg border border-slate-300 bg-slate-50 p-4 select-all">{begin.data.secret}</code>
          <form className="space-y-4" aria-busy={pending} onSubmit={event => { event.preventDefault(); if (pending || !/^\d{6}$/.test(code)) return; setError(null); confirm.mutate({ code }); }}>
            <Label htmlFor="security-confirm" className="leading-relaxed">{copy.confirmLabel}</Label>
            <Input id="security-confirm" className="min-h-11 bg-white border-slate-300 text-slate-950" value={code} onChange={e => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} disabled={pending} aria-describedby={`security-confirm-help${error ? " security-error" : ""}`} />
            <p id="security-confirm-help" className="text-sm text-slate-600">{copy.confirmHelp}</p>
            <Button className={actionStyle} type="submit" disabled={pending || !/^\d{6}$/.test(code)}>{confirm.isPending ? copy.confirming : copy.confirm}</Button>
          </form>
        </>}
      </section>}
      <a className={linkStyle} href="/admin">{copy.back}</a>
    </div>
  </main>;
}
