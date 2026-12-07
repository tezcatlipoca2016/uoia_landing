import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// No backend, network, DOM, credentials or real browser: run actual JSX/event
// handlers with a small state/effect harness, then render with React's SSR renderer.
const h = vi.hoisted(() => ({
  language: "en" as "en" | "es", active: false, index: 0,
  slots: [] as any[], effects: [] as (() => void)[],
  queries: {} as Record<string, any>, mutations: {} as Record<string, any>,
  user: null as any, navigate: vi.fn(), replace: vi.fn(), history: vi.fn(),
  storageRead: vi.fn(), storageWrite: vi.fn(),
}));
vi.mock("react", async original => {
  const actual = await original<typeof import("react")>();
  return { ...actual,
    useState: (initial: any) => {
      if (!h.active) return actual.useState(initial);
      const i = h.index++;
      if (!(i in h.slots)) h.slots[i] = { value: typeof initial === "function" ? initial() : initial };
      return [h.slots[i].value, (next: any) => { h.slots[i].value = typeof next === "function" ? next(h.slots[i].value) : next; }];
    },
    useEffect: (effect: () => (() => void) | void, deps?: unknown[]) => {
      if (!h.active) return actual.useEffect(effect, deps);
      const i = h.index++;
      const previous = h.slots[i];
      if (!previous || !deps || deps.some((dep, n) => !Object.is(dep, previous.deps?.[n]))) {
        h.slots[i] = { deps, cleanup: previous?.cleanup };
        h.effects.push(() => { previous?.cleanup?.(); h.slots[i].cleanup = effect(); });
      }
    },
  };
});
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({
  language: h.language, switchLanguage: (language: "en" | "es") => { h.language = language; }, t: (key: string) => key,
}) }));
vi.mock("wouter", () => ({ useLocation: () => ["/admin/login", h.navigate] }));
vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: () => ({ user: h.user, loading: false }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/components/RichTextEditor", () => ({ RichTextEditor: () => null }));
vi.mock("@/components/BulkParentEmailPanel", () => ({ default: () => null }));
vi.mock("@/components/EnrollmentReviewPanel", () => ({ default: () => null }));
vi.mock("@/components/SchoolInboxPanel", () => ({ default: () => null }));
vi.mock("@/components/EmailAttachmentPicker", () => ({ EmailAttachmentPicker: () => null }));
vi.mock("@/lib/trpc", () => {
  const api = (path = ""): any => new Proxy(() => {}, { get: (_target, name: string) => {
    if (name === "useUtils") return () => api("utils");
    if (name === "useQuery") return () => h.queries[path] ?? { data: undefined, isLoading: false, error: null };
    if (name === "useMutation") return (options: any) => {
      if (!h.mutations[path]) {
        const state: any = { data: undefined, isSuccess: false, isPending: false, mutate: vi.fn() };
        state.reset = vi.fn(() => { state.data = undefined; state.isSuccess = false; state.isPending = false; });
        h.mutations[path] = state;
      }
      h.mutations[path].options = options;
      return h.mutations[path];
    };
    return api(path ? `${path}.${name}` : name);
  } });
  return { trpc: api() };
});

import AdminLogin from "../client/src/pages/AdminLogin";
import AdminSecurity from "../client/src/pages/AdminSecurity";
import AdminDashboard from "../client/src/pages/AdminDashboard";
import LanguageSwitcher from "../client/src/components/LanguageSwitcher";

type Element = React.ReactElement<Record<string, any>>;
function elements(tree: React.ReactNode): Element[] {
  if (Array.isArray(tree)) return tree.flatMap(elements);
  if (!React.isValidElement(tree)) return [];
  const el = tree as Element;
  return [el, ...elements(el.props.children)];
}
function find(tree: React.ReactNode, predicate: (el: Element) => boolean): Element {
  const found = elements(tree).find(predicate);
  expect(found, "expected control in actual page JSX").toBeDefined();
  return found!;
}
function render(page = AdminSecurity) {
  h.index = 0; h.active = true;
  let tree;
  try { tree = page(); } finally { h.active = false; }
  h.effects.splice(0).forEach(effect => effect());
  return tree;
}
function unmount() { h.slots.forEach(slot => slot.cleanup?.()); h.slots = []; }
function html(tree: React.ReactNode) { return renderToStaticMarkup(tree); }
function change(tree: React.ReactNode, id: string, value: string) { find(tree, el => el.props.id === id).props.onChange({ target: { value } }); }
function submit(tree: React.ReactNode) { find(tree, el => el.type === "form").props.onSubmit({ preventDefault: vi.fn() }); }
function click(tree: React.ReactNode, label: string) { find(tree, el => el.props.onClick && el.props.children === label).props.onClick(); }
function switchLanguage(tree: React.ReactNode, language: "en" | "es") {
  const switcher = find(tree, el => el.type === LanguageSwitcher);
  const controls = LanguageSwitcher(switcher.props);
  find(controls, el => el.type === "button" && el.props.lang === language).props.onClick();
}
function mutation(name: string) { return h.mutations[`staffAuth.security.${name}`]; }
function succeed(name: string, data: unknown) { const state = mutation(name); state.data = data; state.isSuccess = true; state.options.onSuccess?.(data); }
function setup() {
  let tree = render(); click(tree, "Start optional setup");
  expect(mutation("begin").mutate).toHaveBeenCalledOnce();
  succeed("begin", { secret: "SYNTHETIC-SETUP-KEY" });
  return render();
}

beforeEach(() => {
  h.language = "en"; h.active = false; h.index = 0; h.slots = []; h.effects = []; h.mutations = {}; h.user = null;
  h.queries = { "staffAuth.security.status": { data: { enabled: false }, isLoading: false, error: null } };
  vi.clearAllMocks();
  vi.stubGlobal("React", React);
  vi.stubGlobal("window", {
    location: { search: "", origin: "https://preview.example.invalid", href: "/admin/login", replace: h.replace },
    history: { replaceState: h.history },
    localStorage: { getItem: h.storageRead, setItem: h.storageWrite },
    sessionStorage: { getItem: h.storageRead, setItem: h.storageWrite },
  });
});
afterEach(() => { unmount(); vi.unstubAllGlobals(); });

describe("native staff account security rendering and events", () => {
  it.each(["en", "es"] as const)("renders one native %s locale with optional MFA and no setup until requested", language => {
    h.language = language;
    const tree = render(); const output = html(tree);
    expect(output).toContain(language === "es" ? 'lang="es-MX"' : 'lang="en"');
    expect(output).toContain(language === "es" ? "Seguridad de la cuenta" : "Account security");
    expect(output).toContain(language === "es" ? "configuración opcional" : "optional setup");
    expect(output).toContain(language === "es" ? "no es resistente al phishing" : "not phishing-resistant");
    expect(output).not.toContain(language === "es" ? "Start optional setup" : "Seguridad de la cuenta");
    expect(output).toContain('href="/admin"');
    expect(output).toContain("English"); expect(output).toContain("Español");
    expect(mutation("begin").mutate).not.toHaveBeenCalled();
    expect(mutation("confirm").mutate).not.toHaveBeenCalled();
    expect(mutation("reset").mutate).not.toHaveBeenCalled();
  });

  it("preserves the pending setup key and typed code across real switcher events without mutation calls", () => {
    let tree = setup(); change(tree, "security-confirm", "123456"); tree = render();
    switchLanguage(tree, "es"); tree = render();
    expect(find(tree, el => el.props.id === "security-confirm").props.value).toBe("123456");
    const output = html(tree);
    expect(output).toContain("SYNTHETIC-SETUP-KEY"); expect(output).toContain("basada en tiempo (TOTP)");
    expect(output).toContain("La configuración vence en diez minutos");
    expect(output).toContain("Confirmar y activar MFA"); expect(output).not.toContain("Confirm and enable MFA");
    expect(mutation("begin").mutate).toHaveBeenCalledOnce(); expect(mutation("confirm").mutate).not.toHaveBeenCalled();
    submit(tree); expect(mutation("confirm").mutate).toHaveBeenCalledWith({ code: "123456" });
  });

  it("blocks incomplete confirmation locally and re-localizes failure feedback without enabling MFA", () => {
    let tree = setup(); change(tree, "security-confirm", "123"); tree = render(); submit(tree);
    expect(mutation("confirm").mutate).not.toHaveBeenCalled();
    mutation("confirm").options.onError(new Error("RAW PRIVATE SERVER ERROR")); tree = render();
    expect(html(tree)).toContain("Unable to confirm setup");
    switchLanguage(tree, "es"); tree = render();
    expect(html(tree)).toContain("No se pudo confirmar la configuración");
    expect(html(tree)).not.toContain("RAW PRIVATE SERVER ERROR");
    expect(html(tree)).not.toContain("Guarda estos códigos de recuperación ahora");
    expect(find(tree, el => el.props.id === "security-confirm").props["aria-describedby"]).toContain("security-error");
  });

  it("preserves begin → confirm → once-only recovery display and clears setup secrets on success/unmount", () => {
    let tree = setup(); change(tree, "security-confirm", "123456"); tree = render(); submit(tree);
    succeed("confirm", { recoveryCodes: ["SYNTHETIC-RECOVERY-001", "SYNTHETIC-RECOVERY-002"] }); tree = render();
    expect(html(tree)).toContain("Save these recovery codes now"); expect(html(tree)).not.toContain("SYNTHETIC-SETUP-KEY");
    expect(mutation("begin").data).toBeUndefined();
    switchLanguage(tree, "es"); tree = render();
    expect(html(tree)).toContain("SYNTHETIC-RECOVERY-001"); expect(html(tree)).toContain("no hay un acceso alternativo automático por correo");
    expect(html(tree)).not.toContain("Save these recovery codes now");
    expect(h.replace).not.toHaveBeenCalled();
    for (const name of ["begin", "confirm", "reset"]) expect(mutation(name).options.gcTime).toBe(0);
    unmount(); expect(mutation("confirm").data).toBeUndefined();
    expect(html(render())).not.toContain("SYNTHETIC-RECOVERY");
    expect(h.storageRead).not.toHaveBeenCalled(); expect(h.storageWrite).not.toHaveBeenCalled();
  });

  it("only leaves recovery display after the explicit saved-codes action", () => {
    setup(); succeed("confirm", { recoveryCodes: ["SYNTHETIC-RECOVERY-001"] });
    const tree = render(); click(tree, "I saved my codes — sign in");
    expect(mutation("confirm").data).toBeUndefined(); expect(h.replace).toHaveBeenCalledWith("/admin/login");
  });

  it("localizes loading, recent-login and setup errors without lockout or a change of settings", () => {
    h.queries["staffAuth.security.status"] = { isLoading: true }; let tree = render();
    expect(html(tree)).toContain("Checking account security");
    h.queries["staffAuth.security.status"] = { error: new Error("PRIVATE") }; tree = render();
    switchLanguage(tree, "es"); tree = render();
    expect(html(tree)).toContain("Esto no cambia tu configuración actual de MFA"); expect(html(tree)).toContain('href="/admin/login"');
    expect(h.replace).not.toHaveBeenCalled(); expect(mutation("reset").mutate).not.toHaveBeenCalled();
    h.queries["staffAuth.security.status"] = { data: { enabled: false } }; tree = render();
    mutation("begin").options.onError(); tree = render();
    expect(html(tree)).toContain("Iniciar la configuración no activa MFA");
    expect(mutation("begin").mutate).not.toHaveBeenCalled();
  });

  it("keeps an enabled account's reset opt-in and preserves unused recovery code during switching", () => {
    h.queries["staffAuth.security.status"] = { data: { enabled: true } };
    let tree = render(); change(tree, "security-reset", " SYNTHETIC-UNUSED-CODE "); tree = render();
    switchLanguage(tree, "es"); tree = render();
    expect(html(tree)).toContain("MFA activada"); expect(html(tree)).toContain("otro código sin usar");
    expect(find(tree, el => el.props.id === "security-reset").props.value).toBe(" SYNTHETIC-UNUSED-CODE ");
    expect(mutation("reset").mutate).not.toHaveBeenCalled();
    submit(tree); expect(mutation("reset").mutate).toHaveBeenCalledWith({ code: "SYNTHETIC-UNUSED-CODE" });
    mutation("reset").options.onError(); tree = render(); expect(html(tree)).toContain("No se pudo restablecer MFA");
    succeed("reset", { success: true }); tree = render();
    expect(html(tree)).toContain("Se restableció MFA"); expect(html(tree)).toContain('href="/admin/login"');
    expect(elements(tree).some(el => el.props.id === "security-reset")).toBe(false);
    expect(h.replace).not.toHaveBeenCalled();
  });

  it("has labeled code controls, announced feedback and usable 44px targets including language choices", () => {
    const tree = setup(); const output = html(tree);
    expect(output).toContain('for="security-confirm"'); expect(output).toContain('id="security-confirm-help"');
    for (const el of elements(tree).filter(el => el.props.onClick || el.props.type === "submit" || el.props.id === "security-confirm" || el.type === "a")) expect(el.props.className).toContain("min-h-11");
    const switcher = find(tree, el => el.type === LanguageSwitcher);
    expect(switcher.props.className).toContain("[&_button]:min-h-11");
    expect(switcher.props.className).toContain("[&_button[aria-pressed=false]]:text-slate-700");
    expect(html(tree)).toContain('aria-pressed="true"');
  });
});

describe("native private login rendering and events", () => {
  it("switches all login labels and help without changing entered credentials or opt-in MFA semantics", () => {
    let tree = render(AdminLogin);
    change(tree, "email", " fixture@example.invalid "); change(tree, "password", " synthetic password "); change(tree, "mfa-code", " SYNTHETIC-CODE "); tree = render(AdminLogin);
    switchLanguage(tree, "es"); tree = render(AdminLogin);
    const output = html(tree);
    expect(output).toContain("Portal del personal"); expect(output).toContain("Contraseña"); expect(output).toContain("si MFA está activada");
    expect(output).not.toContain("Email Address"); expect(output).not.toContain("Leave blank");
    expect(find(tree, el => el.props.id === "email").props.value).toBe(" fixture@example.invalid ");
    expect(find(tree, el => el.props.id === "password").props.value).toBe(" synthetic password ");
    expect(find(tree, el => el.props.id === "mfa-code").props.value).toBe(" SYNTHETIC-CODE ");
    expect(h.mutations["staffAuth.login"].mutate).not.toHaveBeenCalled();
    submit(tree);
    expect(h.mutations["staffAuth.login"].mutate).toHaveBeenCalledWith({ email: "fixture@example.invalid", password: " synthetic password ", mfaCode: "SYNTHETIC-CODE" });
    expect(h.storageWrite).not.toHaveBeenCalled();
  });

  it("keeps MFA optional, localizes validation/server feedback and never exposes raw backend errors", () => {
    let tree = render(AdminLogin); submit(tree); tree = render(AdminLogin);
    expect(html(tree)).toContain("Please enter your email and password");
    switchLanguage(tree, "es"); tree = render(AdminLogin); expect(html(tree)).toContain("Ingresa tu correo electrónico y contraseña");
    change(tree, "email", "fixture@example.invalid"); change(tree, "password", "synthetic"); tree = render(AdminLogin); submit(tree);
    expect(h.mutations["staffAuth.login"].mutate).toHaveBeenCalledWith({ email: "fixture@example.invalid", password: "synthetic", mfaCode: undefined });
    h.mutations["staffAuth.login"].options.onError({ message: "RAW PRIVATE ERROR", data: { code: "UNAUTHORIZED" } }); tree = render(AdminLogin);
    expect(html(tree)).toContain("No se pudo iniciar sesión"); expect(html(tree)).not.toContain("RAW PRIVATE ERROR");
    switchLanguage(tree, "en"); tree = render(AdminLogin); expect(html(tree)).toContain("Unable to sign in");
    h.mutations["staffAuth.login"].options.onError({ data: { code: "INTERNAL_SERVER_ERROR" } }); tree = render(AdminLogin);
    expect(html(tree)).toContain("Authentication is temporarily unavailable");
  });

  it("localizes callback errors from keys, removes only the error URL and cleans sensitive mutation payloads on unmount", () => {
    window.location.search = "?error=google_failed";
    let tree = render(AdminLogin); expect(html(tree)).toContain("Google sign-in failed");
    expect(h.history).toHaveBeenCalledWith({}, "", "/admin/login");
    switchLanguage(tree, "es"); tree = render(AdminLogin); expect(html(tree)).toContain("Falló el inicio de sesión con Google");
    expect(h.mutations["staffAuth.login"].options.gcTime).toBe(0); expect(mutation("googleComplete").options.gcTime).toBe(0);
    unmount(); expect(h.mutations["staffAuth.login"].reset).toHaveBeenCalledOnce(); expect(mutation("googleComplete").reset).toHaveBeenCalledOnce();
  });

  it("keeps Google MFA recovery challenge and exact completion/redirect contract in Spanish", () => {
    window.location.search = "?mfa=google";
    let tree = render(AdminLogin); change(tree, "mfa-code", " SYNTHETIC-RECOVERY "); tree = render(AdminLogin);
    switchLanguage(tree, "es"); tree = render(AdminLogin);
    expect(html(tree)).toContain("Completa el inicio de sesión con Google");
    expect(html(tree)).toContain("Verificar e iniciar sesión");
    expect(html(tree)).not.toContain("Deja el campo vacío");
    expect(elements(tree).some(el => el.props.id === "email" || el.props.id === "password")).toBe(false);
    submit(tree); expect(mutation("googleComplete").mutate).toHaveBeenCalledWith({ code: "SYNTHETIC-RECOVERY" });
    mutation("googleComplete").options.onError(); tree = render(AdminLogin); expect(html(tree)).toContain("No se pudo verificar");
    mutation("googleComplete").options.onSuccess(); expect(h.replace).toHaveBeenCalledWith("/admin");
    expect(h.mutations["staffAuth.login"].mutate).not.toHaveBeenCalled();
  });

  it("starts the existing Google flow only on explicit click and uses labeled 44px controls", () => {
    const tree = render(AdminLogin); const output = html(tree);
    expect(window.location.href).toBe("/admin/login");
    for (const id of ["email", "password", "mfa-code"]) {
      expect(output).toContain(`for="${id}"`);
      expect(find(tree, el => el.props.id === id).props.className).toContain("min-h-11");
    }
    for (const el of elements(tree).filter(el => el.props.onClick || el.props.type === "submit" || el.type === "a")) expect(el.props.className).toContain("min-h-11");
    const google = find(tree, el => el.props.onClick && html(el).includes("Sign in with Google")); google.props.onClick();
    expect(window.location.href).toBe("/api/admin/auth/google?origin=https%3A%2F%2Fpreview.example.invalid");
    expect(h.mutations["staffAuth.login"].mutate).not.toHaveBeenCalled();
  });
});

describe("private workspace header shortcut", () => {
  it.each(["admin", "admissions", "teacher"])("shows localized account security for an active %s staff session without removing existing controls", role => {
    h.queries["staffAuth.me"] = { data: { id: -1, name: "Synthetic Staff", role } };
    let tree = render(AdminDashboard); let header = (tree as Element).props.children[0];
    const link = find(header, el => el.type === "a" && el.props.href === "/admin/security");
    expect(html(link)).toContain("Account security"); expect(link.props.className).toContain("min-h-11");
    expect(html(header)).toContain("Synthetic Staff"); expect(html(header)).toContain("crm.signOut"); expect(html(header)).toContain("crm.site");
    if (role !== "teacher") { expect(html(header)).toContain("Email parents"); expect(html(header)).toContain("School Inbox"); }
    h.language = "es"; tree = render(AdminDashboard); header = (tree as Element).props.children[0];
    expect(html(header)).toContain("Seguridad de la cuenta");
    expect(html(header)).not.toContain("Account security");
    if (role !== "teacher") {
      find(header, el => el.props.onClick && html(el).includes("Email parents")).props.onClick();
      expect(h.history).toHaveBeenCalledWith({}, "", "/admin?tab=parent-email");
      find(header, el => el.props.onClick && html(el).includes("Bandeja del colegio")).props.onClick();
      expect(h.history).toHaveBeenCalledWith({}, "", "/admin?tab=inbox");
    }
  });

  it("does not advertise staff-MFA management to owner-only or anonymous sessions", () => {
    h.user = { role: "admin", name: "Synthetic Owner" };
    let tree = render(AdminDashboard); expect(html((tree as Element).props.children[0])).not.toContain("/admin/security");
    h.user = null; tree = render(AdminDashboard); expect(html(tree)).not.toContain("/admin/security");
  });

  it("adds no persistence, external recovery service, identity management or language-key remount", () => {
    for (const page of ["AdminLogin", "AdminSecurity"]) {
      const source = readFileSync(`client/src/pages/${page}.tsx`, "utf8");
      expect(source).not.toMatch(/localStorage|sessionStorage|document\.cookie|key=\{language\}|key=\{isSpanish\}/);
      expect(source).not.toMatch(/staffAuth\.(create|updateRole|resetPassword|toggleActive)|googleAdmins\./);
      expect(source).toContain("<LanguageSwitcher"); expect(source).toContain("useLanguage");
    }
  });
});
