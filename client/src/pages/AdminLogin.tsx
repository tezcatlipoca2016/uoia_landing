import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { Loader2, Lock, Mail, Shield } from "lucide-react";

// Google "G" SVG icon
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

const COPY = {
  en: {
    title: "Staff Portal", signIn: "Sign In",
    intro: "Use your Google account or staff credentials to access the admin dashboard.",
    google: "Sign in with Google", redirecting: "Redirecting to Google…", divider: "or use email & password",
    email: "Email Address", password: "Password",
    mfaLabel: "Authenticator or recovery code", optional: "(if enabled)",
    mfaHelp: "Use your current 6-digit code or an unused offline recovery code. Leave blank if you have not enabled MFA.",
    googleMfaHelp: "Use your current 6-digit authenticator code or an unused offline recovery code. To restart, choose Sign in with Google.",
    googleMfaStatus: "Complete Google sign-in with your authenticator or an unused recovery code.",
    signingIn: "Signing in…", verify: "Verify and sign in", passwordSignIn: "Sign In with Password",
    managed: "Staff accounts are managed by the academy administrator.", contact: "Request access by email",
    welcome: (name: string) => `Welcome back, ${name}!`,
    errors: {
      google_not_configured: "Google login is not yet configured. Please use email & password or contact your administrator.",
      google_denied: "Google sign-in was cancelled.",
      no_email: "Google sign-in could not be completed. Please try again.",
      not_whitelisted: "Google sign-in could not be completed. Contact your administrator for access.",
      account_inactive: "Google sign-in could not be completed. Contact your administrator for access.",
      google_failed: "Google sign-in failed. Please try again or use email & password.",
      db_unavailable: "Authentication is temporarily unavailable. Please try again shortly.",
      missing: "Please enter your email and password.",
      login: "Unable to sign in. Check your credentials and, if MFA is enabled, your authenticator or recovery code, or try again later.",
      googleMfa: "Unable to verify. Try a current authenticator code or an unused recovery code, or restart Google sign-in.",
    },
  },
  es: {
    title: "Portal del personal", signIn: "Iniciar sesión",
    intro: "Usa tu cuenta de Google o tus credenciales del personal para acceder al panel de administración.",
    google: "Iniciar sesión con Google", redirecting: "Redirigiendo a Google…", divider: "o usa tu correo y contraseña",
    email: "Correo electrónico", password: "Contraseña",
    mfaLabel: "Código de autenticación o de recuperación", optional: "(si MFA está activada)",
    mfaHelp: "Usa tu código actual de 6 dígitos o un código de recuperación sin usar, guardado sin conexión. Deja el campo vacío si no has activado MFA.",
    googleMfaHelp: "Usa el código actual de 6 dígitos de tu app de autenticación o un código de recuperación sin usar, guardado sin conexión. Para reiniciar, selecciona Iniciar sesión con Google.",
    googleMfaStatus: "Completa el inicio de sesión con Google usando tu app de autenticación o un código de recuperación sin usar.",
    signingIn: "Iniciando sesión…", verify: "Verificar e iniciar sesión", passwordSignIn: "Iniciar sesión con contraseña",
    managed: "La administración de la academia gestiona las cuentas del personal.", contact: "Solicitar acceso por correo",
    welcome: (name: string) => `¡Bienvenido de nuevo, ${name}!`,
    errors: {
      google_not_configured: "El inicio de sesión con Google aún no está configurado. Usa tu correo y contraseña o contacta a la administración.",
      google_denied: "Se canceló el inicio de sesión con Google.",
      no_email: "No se pudo completar el inicio de sesión con Google. Inténtalo de nuevo.",
      not_whitelisted: "No se pudo completar el inicio de sesión con Google. Contacta a la administración para solicitar acceso.",
      account_inactive: "No se pudo completar el inicio de sesión con Google. Contacta a la administración para solicitar acceso.",
      google_failed: "Falló el inicio de sesión con Google. Inténtalo de nuevo o usa tu correo y contraseña.",
      db_unavailable: "La autenticación no está disponible temporalmente. Inténtalo de nuevo en unos momentos.",
      missing: "Ingresa tu correo electrónico y contraseña.",
      login: "No se pudo iniciar sesión. Revisa tus credenciales y, si MFA está activada, tu código de autenticación o de recuperación, o inténtalo más tarde.",
      googleMfa: "No se pudo verificar. Usa un código actual de tu app de autenticación o un código de recuperación sin usar, o reinicia el inicio de sesión con Google.",
    },
  },
} as const;
type LoginError = keyof typeof COPY.en.errors;
const CALLBACK_ERRORS = ["google_not_configured", "google_denied", "no_email", "not_whitelisted", "account_inactive", "google_failed", "db_unavailable"] as const;
const languageStyle = "border-slate-300! bg-white! [&_svg]:text-teal-700 [&_button]:min-h-11 [&_button]:min-w-11 [&_button[aria-pressed=false]]:text-slate-700 [&_button[aria-pressed=false]:hover]:bg-slate-100 [&_button[aria-pressed=false]:hover]:text-slate-950 [&_button]:focus-visible:outline-teal-700";

export default function AdminLogin() {
  const { language } = useLanguage();
  const copy = COPY[language];
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [googleMfa] = useState(() => new URLSearchParams(window.location.search).get("mfa") === "google");
  const [error, setError] = useState<LoginError | null>(() => {
    const value = new URLSearchParams(window.location.search).get("error");
    return CALLBACK_ERRORS.find(key => key === value) ?? null;
  });
  const googleMfaMutation = trpc.staffAuth.security.googleComplete.useMutation({
    gcTime: 0,
    onSuccess: () => { window.location.replace("/admin"); },
    onError: () => setError("googleMfa"),
  });
  // Keep callback errors as keys so visible feedback follows native language changes.
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("error");
    if (CALLBACK_ERRORS.some(key => key === value)) window.history.replaceState({}, "", "/admin/login");
  }, []);
  const loginMutation = trpc.staffAuth.login.useMutation({
    gcTime: 0,
    onSuccess: (data) => { toast.success(copy.welcome(data.name)); navigate("/admin"); },
    onError: (err) => setError(err.data?.code === "INTERNAL_SERVER_ERROR" ? "db_unavailable" : "login"),
  });
  const clearLogin = loginMutation.reset;
  const clearGoogleMfa = googleMfaMutation.reset;
  useEffect(() => () => { clearLogin(); clearGoogleMfa(); }, [clearLogin, clearGoogleMfa]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (googleMfa) { googleMfaMutation.mutate({ code: mfaCode.trim() }); return; }
    if (!email.trim() || !password.trim()) { setError("missing"); return; }
    loginMutation.mutate({ email: email.trim(), password, mfaCode: mfaCode.trim() || undefined });
  };
  const handleGoogleLogin = () => {
    setGoogleLoading(true);
    window.location.href = `/api/admin/auth/google?origin=${encodeURIComponent(window.location.origin)}`;
  };
  const busy = loginMutation.isPending || googleMfaMutation.isPending || googleLoading;

  return (
    <main lang={language === "es" ? "es-MX" : "en"} className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50 to-sky-50 text-slate-950 flex items-center justify-center p-4">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-100">
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(15,118,110,0.12) 1px, transparent 0)", backgroundSize: "40px 40px" }} />
      </div>
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex justify-end"><LanguageSwitcher className={languageStyle} /></div>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 mb-4 shadow-sm"><Shield aria-hidden="true" className="w-8 h-8 text-teal-700" /></div>
          <h1 className="text-2xl font-bold text-slate-950">{copy.title}</h1>
          <p className="text-slate-600 text-sm mt-1">Universal One International Academy</p>
        </div>
        <Card className="bg-white/90 border-slate-200 backdrop-blur-sm shadow-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-slate-950 text-xl">{copy.signIn}</CardTitle>
            <CardDescription className="text-slate-600">{copy.intro}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {error && <p id="login-error" role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{copy.errors[error]}</p>}
            <Button type="button" onClick={handleGoogleLogin} disabled={busy} className="min-h-11 h-auto whitespace-normal w-full bg-white hover:bg-gray-50 text-gray-700 font-semibold border border-gray-300 shadow-sm flex items-center justify-center gap-3 py-2.5 transition-colors focus-visible:ring-teal-700">
              {googleLoading ? <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin text-gray-500" /> : <GoogleIcon className="w-5 h-5" />}
              {googleLoading ? copy.redirecting : copy.google}
            </Button>
            <div className="relative">
              <div aria-hidden="true" className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
              <div className="relative flex justify-center text-xs"><span className="bg-white px-3 text-slate-600">{copy.divider}</span></div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4" aria-busy={busy} aria-describedby={error ? "login-error" : undefined}>
              {googleMfa && <p role="status" className="text-sm text-slate-700">{copy.googleMfaStatus}</p>}
              {!googleMfa && <>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-slate-700 text-sm font-medium">{copy.email}</Label>
                  <div className="relative">
                    <Mail aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <Input id="email" type="email" placeholder="staff@universaloneacademy.com" value={email} onChange={e => setEmail(e.target.value)} className="min-h-11 pl-10 bg-white border-slate-300 text-slate-950 placeholder:text-slate-500 focus:border-teal-600 focus:ring-teal-600/20" autoComplete="email" autoCapitalize="none" spellCheck={false} disabled={loginMutation.isPending || googleLoading} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-slate-700 text-sm font-medium">{copy.password}</Label>
                  <div className="relative">
                    <Lock aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <Input id="password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="min-h-11 pl-10 bg-white border-slate-300 text-slate-950 placeholder:text-slate-500 focus:border-teal-600 focus:ring-teal-600/20" autoComplete="current-password" disabled={loginMutation.isPending || googleLoading} />
                  </div>
                </div>
              </>}
              <div className="space-y-2">
                <Label htmlFor="mfa-code" className="leading-relaxed text-slate-700">{copy.mfaLabel} {!googleMfa && copy.optional}</Label>
                <Input id="mfa-code" className="min-h-11 bg-white border-slate-300 text-slate-950" value={mfaCode} onChange={event => setMfaCode(event.target.value)} autoComplete="one-time-code" autoCapitalize="none" spellCheck={false} maxLength={64} aria-describedby="mfa-help" />
                <p id="mfa-help" className="text-xs leading-relaxed text-slate-600">{googleMfa ? copy.googleMfaHelp : copy.mfaHelp}</p>
              </div>
              <Button type="submit" className="min-h-11 h-auto whitespace-normal w-full bg-teal-700 hover:bg-teal-800 text-white font-semibold py-2.5 transition-colors focus-visible:ring-teal-700" disabled={busy}>
                {loginMutation.isPending || googleMfaMutation.isPending ? <><Loader2 aria-hidden="true" className="w-4 h-4 mr-2 animate-spin" />{copy.signingIn}</> : googleMfa ? copy.verify : copy.passwordSignIn}
              </Button>
            </form>
            <div className="pt-4 border-t border-slate-200 text-center">
              <p className="text-slate-600 text-xs">{copy.managed}</p>
              <a href="mailto:Contact@universaloneacademy.com" className="inline-flex min-h-11 max-w-full items-center rounded px-2 text-sm text-teal-800 underline underline-offset-4 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">{copy.contact}</a>
            </div>
          </CardContent>
        </Card>
        <p className="text-center text-slate-600 text-xs mt-6">&copy; {new Date().getFullYear()} Universal One International Academy</p>
      </div>
    </main>
  );
}
