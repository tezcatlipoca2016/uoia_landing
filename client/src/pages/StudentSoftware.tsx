import { useEffect, useState, type FormEvent } from "react";
import { Link } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  KeyRound,
  LockKeyhole,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { edTechTools } from "@/lib/edTechTools";
import type { EdTechToolId } from "@/lib/edTechLicensing";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2";
type SchoolToolId = Exclude<EdTechToolId, "bundle">;
export type SchoolAccessView =
  | "loading"
  | "unavailable"
  | "locked"
  | "unlocked";
type SchoolAccessProps = {
  isSpanish: boolean;
  view: SchoolAccessView;
  pending?: boolean;
  opening?: SchoolToolId | null;
  error?: string | null;
  onUnlock?: (code: string) => Promise<boolean>;
  onLock?: () => void;
  onLaunch?: (toolId: SchoolToolId) => void;
};

/** Pure presentation: no passwords, session tokens or learner records are rendered. */
export function StudentSoftwareContent({
  isSpanish,
  view,
  pending = false,
  opening = null,
  error,
  onUnlock,
  onLock,
  onLaunch,
}: SchoolAccessProps) {
  const [code, setCode] = useState("");
  const language = isSpanish ? "es" : "en";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitted = code;
    setCode("");
    if (submitted && onUnlock) await onUnlock(submitted);
  }
  return (
    <main
      lang={language}
      translate="no"
      className="notranslate min-h-[70vh] bg-[#f8f5ec] px-4 pb-16 pt-28 text-emerald-950 sm:px-6 sm:pt-32"
    >
      <div className="mx-auto max-w-6xl">
        <Link
          href="/student-dashboard"
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-bold text-emerald-800 underline underline-offset-4 ${focus}`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isSpanish
            ? "Volver al panel del estudiante"
            : "Back to Student Dashboard"}
        </Link>
        <header className="mt-6 grid gap-6 rounded-3xl bg-emerald-900 p-6 text-white sm:p-9 lg:grid-cols-[minmax(0,1fr)_270px]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.14em] text-emerald-200">
              Universal One ·{" "}
              {isSpanish ? "Estudiantes de la academia" : "Academy students"}
            </p>
            <h1 className="mt-3 max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              {isSpanish
                ? "Tu software. Incluido en tu escuela."
                : "Your software. Included with school."}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-emerald-50">
              {isSpanish
                ? "Typebridge, StarNet Quest y Amoxcalli están incluidos sin costo adicional para nuestros estudiantes inscritos. Usa el código escolar que te dio tu docente: no necesitas comprar una licencia ni ingresar una tarjeta."
                : "Typebridge, StarNet Quest and Amoxcalli are included at no additional charge for our enrolled students. Use the school code your teacher gave you—no license purchase or payment card needed."}
            </p>
          </div>
          <aside className="self-center rounded-2xl border border-white/20 bg-white/10 p-5">
            <ShieldCheck
              aria-hidden="true"
              className="h-8 w-8 text-emerald-200"
            />
            <h2 className="mt-3 text-lg font-bold">
              {isSpanish
                ? "Acceso escolar, sin pago"
                : "School access, no checkout"}
            </h2>
            <p className="mt-2 text-sm leading-7 text-emerald-50">
              {isSpanish
                ? "Solo para estudiantes inscritos de Universal One. Mantén tu código privado."
                : "For enrolled Universal One students only. Keep your school code private."}
            </p>
          </aside>
        </header>

        <section
          id="school-access"
          aria-labelledby="school-access-title"
          className="mt-7 scroll-mt-24 rounded-3xl border border-emerald-900/15 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex items-start gap-3">
            <KeyRound
              aria-hidden="true"
              className="mt-1 h-6 w-6 shrink-0 text-emerald-700"
            />
            <div>
              <h2 id="school-access-title" className="text-2xl font-black">
                {view === "unlocked"
                  ? isSpanish
                    ? "Acceso escolar desbloqueado"
                    : "School access unlocked"
                  : isSpanish
                    ? "Entra con tu código escolar"
                    : "Enter your school code"}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-emerald-950/75">
                {isSpanish
                  ? "Este acceso evita la compra de una licencia. No cambia tu cuenta, tu aula ni tu progreso en cada herramienta."
                  : "This access skips the license purchase. It does not change your individual account, classroom or progress in each tool."}
              </p>
            </div>
          </div>
          {view === "loading" && (
            <p
              role="status"
              className="mt-5 text-sm font-semibold text-emerald-800"
            >
              {isSpanish
                ? "Verificando tu acceso escolar…"
                : "Checking your school access…"}
            </p>
          )}
          {view === "unavailable" && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950"
            >
              {isSpanish
                ? "El acceso escolar no está disponible temporalmente. Pide ayuda a tu docente; no compres una licencia si ya estás inscrito."
                : "School access is temporarily unavailable. Ask your teacher for help; do not buy a license if you are already enrolled."}
              <Link
                href="/contact"
                className={`ml-2 inline-block font-bold underline underline-offset-4 ${focus}`}
              >
                {isSpanish ? "Contactar al equipo" : "Contact the team"}
              </Link>
            </div>
          )}
          {view === "locked" && (
            <form className="mt-6 max-w-xl" onSubmit={submit}>
              <label
                htmlFor="school-access-code"
                className="block text-sm font-bold"
              >
                {isSpanish ? "Código de acceso escolar" : "School access code"}
              </label>
              <p
                id="school-code-help"
                className="mt-2 text-xs leading-6 text-emerald-950/70"
              >
                {isSpanish
                  ? "Usa cualquiera de los códigos escolares vigentes que te compartió tu docente. Distingue mayúsculas y minúsculas."
                  : "Use a current school code shared by your teacher. Codes are case-sensitive."}
              </p>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  id="school-access-code"
                  name="school-code"
                  type="password"
                  value={code}
                  onChange={event => setCode(event.target.value)}
                  required
                  minLength={1}
                  maxLength={128}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-describedby="school-code-help"
                  disabled={pending}
                  className={`min-h-12 min-w-0 flex-1 rounded-xl border border-emerald-900/25 bg-[#fcfbf7] px-4 py-3 text-base text-emerald-950 ${focus}`}
                />
                <Button
                  type="submit"
                  disabled={pending || !code}
                  className="h-auto min-h-12 rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white hover:bg-emerald-900"
                >
                  {pending
                    ? isSpanish
                      ? "Verificando…"
                      : "Checking…"
                    : isSpanish
                      ? "Desbloquear acceso escolar"
                      : "Unlock school access"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </form>
          )}
          {view === "unlocked" && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50 p-4">
              <p
                role="status"
                className="flex items-center gap-2 text-sm font-bold text-emerald-900"
              >
                <Check aria-hidden="true" className="h-5 w-5 shrink-0" />
                {isSpanish
                  ? "Incluido en tu escuela · Sin Stripe ni tarjeta"
                  : "Included with school · No Stripe or payment card"}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={onLock}
                disabled={pending}
                className="min-h-11 rounded-xl border-emerald-900/20 bg-white text-emerald-900 hover:bg-emerald-100"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {isSpanish ? "Cerrar acceso escolar" : "Lock school access"}
              </Button>
            </div>
          )}
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-900"
            >
              {error}
            </p>
          )}
        </section>

        <section aria-labelledby="school-tools-title" className="mt-9">
          <h2 id="school-tools-title" className="text-2xl font-black">
            {isSpanish ? "Elige tu herramienta" : "Choose your learning tool"}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-emerald-950/75">
            {isSpanish
              ? "Después de desbloquear, abre la herramienta e inicia sesión con tu cuenta de estudiante si se solicita. Cada estudiante conserva su propio progreso. Este código no es una contraseña de docente ni de administrador."
              : "After unlocking, open a tool and sign in with your own student account if prompted. Each student keeps their own progress. This code is not a teacher or administrator password."}
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {edTechTools.map(tool => (
              <article
                key={tool.id}
                className="flex min-w-0 flex-col rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm"
              >
                <img
                  src={tool.logo}
                  alt=""
                  aria-hidden="true"
                  className="h-16 w-16 rounded-xl bg-white object-contain p-1"
                />
                <h3 className="mt-4 text-2xl font-black">{tool.title}</h3>
                <p className="mt-2 text-xs font-bold leading-6 text-emerald-800">
                  {tool.subtitle[language]}
                </p>
                <p className="mb-6 mt-3 flex-1 text-sm leading-7 text-emerald-950/80">
                  {tool.description[language]}
                </p>
                <Button
                  type="button"
                  onClick={() => onLaunch?.(tool.id)}
                  disabled={view !== "unlocked" || Boolean(opening) || pending}
                  className="h-auto min-h-12 w-full whitespace-normal rounded-xl bg-emerald-800 px-4 py-3 text-center font-bold text-white hover:bg-emerald-900"
                >
                  {opening === tool.id
                    ? isSpanish
                      ? "Abriendo…"
                      : "Opening…"
                    : isSpanish
                      ? `Abrir ${tool.title}`
                      : `Open ${tool.title}`}
                  {view === "unlocked" ? (
                    <ArrowRight
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <LockKeyhole
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </Button>
                <p className="mt-3 text-xs leading-6 text-emerald-950/65">
                  {view === "unlocked"
                    ? isSpanish
                      ? "Se abre en el sitio de la herramienta. Tu inicio de sesión de estudiante sigue siendo individual."
                      : "Continues to the tool’s website. Your student sign-in remains individual."
                    : isSpanish
                      ? "Desbloquea primero con tu código escolar."
                      : "Unlock with your school code first."}
                </p>
              </article>
            ))}
          </div>
        </section>
      <p className="mt-7 text-xs leading-7 text-emerald-950/70">
        {isSpanish
          ? "Por seguridad, el acceso escolar vence después de 8 horas. En un equipo compartido, cierra este acceso y también tu sesión en cada herramienta al terminar. Las cuentas y el progreso se gestionan por separado en cada plataforma."
          : "For security, school access expires after 8 hours. On a shared device, lock this access and sign out of each learning tool when finished. Accounts and progress are managed separately by each platform."}
      </p>
      <p className="mt-3 text-sm leading-7 text-emerald-950/75">
        {isSpanish
            ? "¿Aprendes en casa y no estás inscrito en Universal One?"
            : "Homeschooling and not enrolled at Universal One?"}{" "}
          <Link
            href="/learning-software#license-plans"
            className={`rounded font-bold text-emerald-800 underline underline-offset-4 ${focus}`}
          >
            {isSpanish ? "Ver licencias para familias" : "View family licenses"}
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function StudentSoftware() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const status = trpc.academyAccess.status.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });
  const unlock = trpc.academyAccess.unlock.useMutation();
  const lock = trpc.academyAccess.lock.useMutation();
  const launch = trpc.academyAccess.launch.useMutation();
  const [opening, setOpening] = useState<SchoolToolId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const view: SchoolAccessView = status.isLoading
    ? "loading"
    : status.isError || !status.data?.configured
      ? "unavailable"
      : status.data.unlocked
        ? "unlocked"
        : "locked";
  useEffect(() => {
    const oldTitle = document.title;
    document.title = `${isSpanish ? "Acceso escolar al software" : "School software access"} | Universal One`;
    window.scrollTo(0, 0);
    return () => {
      document.title = oldTitle;
    };
  }, [isSpanish]);
  useEffect(() => {
    if (!status.data?.expiresAtMs) return;
    const timer = window.setTimeout(
      () => {
        void status.refetch();
      },
      Math.max(0, status.data.expiresAtMs - Date.now()) + 500
    );
    return () => window.clearTimeout(timer);
  }, [status.data?.expiresAtMs]);
  async function handleUnlock(code: string) {
    setError(null);
    try {
      await unlock.mutateAsync({ code });
      await status.refetch();
      return true;
    } catch (cause) {
      const limited =
        typeof cause === "object" &&
        cause !== null &&
        "data" in cause &&
        (cause as { data?: { code?: string } }).data?.code ===
          "TOO_MANY_REQUESTS";
      setError(
        limited
          ? isSpanish
            ? "Demasiados intentos. Espera 15 minutos o pide ayuda a tu docente."
            : "Too many attempts. Wait 15 minutes or ask your teacher for help."
          : isSpanish
            ? "No se pudo desbloquear el acceso. Revisa tu código escolar o pide ayuda a tu docente."
            : "Unable to unlock access. Check your school code or ask your teacher for help."
      );
      return false;
    } finally {
      unlock.reset();
    }
  }
  async function handleLock() {
    setError(null);
    try {
      await lock.mutateAsync();
      await status.refetch();
    } catch {
      setError(
        isSpanish
          ? "No se pudo cerrar el acceso. Inténtalo de nuevo antes de dejar el equipo."
          : "Unable to lock access. Try again before leaving this device."
      );
    }
  }
  async function handleLaunch(toolId: SchoolToolId) {
    setError(null);
    setOpening(toolId);
    try {
      const result = await launch.mutateAsync({ toolId });
      const destination = new URL(result.launchUrl);
      const tool = edTechTools.find(item => item.id === toolId);
      if (
        !tool ||
        destination.origin !== new URL(tool.url).origin ||
        destination.pathname !== "/academy-access" ||
        !destination.hash.startsWith("#ticket=")
      )
        throw new Error("Invalid tool destination");
      window.location.assign(result.launchUrl);
    } catch {
      setError(
        isSpanish
          ? "No se pudo abrir la herramienta. Vuelve a desbloquear el acceso o pide ayuda a tu docente."
          : "Unable to open the tool. Unlock access again or ask your teacher for help."
      );
      await status.refetch();
    } finally {
      setOpening(null);
      launch.reset();
    }
  }
  return (
    <div className="min-h-screen bg-[#f8f5ec] text-emerald-950">
      <NavBar />
      <StudentSoftwareContent
        isSpanish={isSpanish}
        view={view}
        pending={unlock.isPending || lock.isPending}
        opening={opening}
        error={error}
        onUnlock={handleUnlock}
        onLock={handleLock}
        onLaunch={handleLaunch}
      />
      <Footer />
    </div>
  );
}
