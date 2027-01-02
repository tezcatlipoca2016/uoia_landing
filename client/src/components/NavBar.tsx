import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X, ChevronDown, Globe, Zap, Award, BookOpen, Users, Camera, Star, Trophy, Tent, GraduationCap, ClipboardCheck, Calendar, ShoppingBag, HeartHandshake, BarChart3, Leaf, LayoutDashboard, Vote, Gamepad2, MapPin, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { STUDENT_COUNCIL_VOTING_URL } from "@/lib/studentCouncilVoting";
import { STEAM_ARCADE_URL } from "@/lib/educationalArcade";
import { CONKAL_GUIDE_PATH } from "@shared/conkalGuide";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { navigationLabel, navigationDescription } from "@/lib/navigationLocalization";
import { claimPublicOverlay, releasePublicOverlay } from "@/lib/publicUiOverlays";

export type NavigationItem = {
  label: string; labelEs?: string; href: string; icon: LucideIcon;
  desc?: string; descEs?: string; external?: boolean; featured?: boolean;
};
export type NavigationGroup = {
  label: string; labelEs?: string; href: string; children: readonly NavigationItem[];
};

const ORIGINAL_LINKS: readonly NavigationGroup[] = [
  {
    label: "Programs",
    href: "#",
    children: [
      { label: "AI Academy", href: "/ai-academy", icon: BookOpen, desc: "AI-supported learning blocks and STEAM electives", featured: true },
      { label: "STEAM Curriculum", href: "/steam-curriculum", icon: Zap, desc: "Science, technology, engineering, arts, and math" },
      { label: "Homeschool Curriculum & Licenses", labelEs: "Currículo y licencias para homeschool", href: "/learning-software#homeschool-licenses", icon: BookOpen, desc: "Student and family licenses for learning at home", descEs: "Licencias individuales y familiares para aprender en casa" },
      { label: "UNI Forex Course", labelEs: "Curso UNI Forex", href: "https://uniforex-gwqvmkys.manus.space/", icon: BarChart3, desc: "Student financial literacy · education, not trading advice", descEs: "Educación financiera · no es asesoría de inversión", external: true },
      { label: "Polyglot & LIOTA", href: "/polyglot", icon: Globe, desc: "Multilingual learning with the LIOTA partnership" },
      { label: "English Placement", href: "/english-placement", icon: ClipboardCheck, desc: "Age-appropriate English level guidance" },
      { label: "Teacher Training", href: "/teacher-training", icon: GraduationCap, desc: "Live STEAM, ESL & AI teacher training · Mérida or online", descEs: "Formación docente en vivo en STEAM, ESL e IA · Mérida o en línea" },
      { label: "Skateboard Academy", labelEs: "Academia de Skate", href: "/skateboard-academy", icon: Trophy, desc: "NIIK Skate partnership · Friday & Saturday public classes", descEs: "En alianza con NIIK Skate · viernes y sábados abiertos al público" },
    ],
  },
  {
    label: "Student Life",
    href: "#",
    children: [
      { label: "Student Dashboard", labelEs: "Panel del estudiante", href: "/student-dashboard", icon: LayoutDashboard, desc: "All student courses and community resources in one place", descEs: "Cursos y recursos de la comunidad en un solo lugar" },
      { label: "Student Council Voting", labelEs: "Votación del Consejo Estudiantil", href: STUDENT_COUNCIL_VOTING_URL, icon: Vote, desc: "Special voting · use your student ID and private voting code", descEs: "Votación especial · usa tu ID de estudiante y código privado", external: true },
      { label: "Learning Software & Licenses", labelEs: "Software educativo y licencias", href: "/learning-software", icon: BookOpen, desc: "Learning tools, world educational games and three-tool licenses", descEs: "Herramientas, juegos educativos del mundo y licencias de tres plataformas" },
      { label: "World Games Arcade", labelEs: "Arcade de juegos del mundo", href: STEAM_ARCADE_URL, icon: Gamepad2, desc: "Play and learn · educational games from around the world", descEs: "Juega y aprende · juegos educativos de distintas partes del mundo", external: true },
      { label: "Worldschool Yucatán", href: "/worldschool", icon: Leaf, desc: "Our eco-community · Conkal Hub in development" },
      { label: "Athletics", href: "/athletics", icon: Trophy, desc: "Training, teamwork, and student athletic development" },
      { label: "UNI1 Stars FC", href: "https://uni1stars-e47huwxu.manus.space/", icon: Star, desc: "Football lessons and training games for young players", external: true },
      { label: "LIOTA Camps", href: "https://liotacamps.com", icon: Tent, desc: "Seasonal camps for ages 4–18", external: true },
    ],
  },
  {
    label: "Admissions",
    href: "/apply",
    children: [
      { label: "Request a Visit", labelEs: "Solicitar una visita", href: "/schedule-visit", icon: Calendar, desc: "Request a tour; Admissions confirms availability", descEs: "Solicita un recorrido; Admisiones confirma la disponibilidad", featured: true },
      { label: "Conkal · Family Guide", labelEs: "Conkal · Guía para familias", href: CONKAL_GUIDE_PATH, icon: MapPin, desc: "Spanish-language guide to the academy", descEs: "Guía en español para conocer la academia" },
      { label: "New Family Guide", href: "/new-family", icon: HeartHandshake, desc: "Downloads, tour guidance, and next steps" },
      { label: "Parent Stories", href: "/parent-stories", icon: Users, desc: "Real parent interviews about learning, English, and school life" },
      { label: "Start an Application", href: "/apply", icon: GraduationCap, desc: "Begin your family’s UOIA application" },
      { label: "Complete Enrollment", labelEs: "Completar inscripción", href: "/enrollment", icon: ClipboardCheck, desc: "Verify your email, upload required documents, and submit your full file", descEs: "Verifica tu correo, sube documentos y envía el expediente completo" },
      { label: "Scholarships & Becas", href: "/apply#scholarships", icon: Award, desc: "Merit, need-based, athletic, and sibling support" },
      { label: "Choose STEAM Tracks", href: "/track-selection", icon: ClipboardCheck, desc: "Select preferred afternoon learning tracks" },
      { label: "Track an Application", href: "/portal", icon: ClipboardCheck, desc: "Check your application progress" },
    ],
  },
  {
    label: "About", labelEs: "Nosotros",
    href: "#",
    children: [
      { label: "Our Academy", href: "/about", icon: Users, desc: "Our mission, team, campuses, and story" },
      { label: "Academy Data", href: "/academy-data", icon: BarChart3, desc: "Monthly public evidence and family reports" },
      { label: "Gallery & Videos", href: "/media", icon: Camera, desc: "A look at UOIA learning and community life" },
      { label: "LIOTA × UOIA Merch", href: "/merch", icon: ShoppingBag, desc: "Shirts and hats for our learning community" },
      { label: "News & Updates", href: "/blog", icon: BookOpen, desc: "Stories and updates from the academy" },
      { label: "Join Our Team", href: "/careers", icon: GraduationCap, desc: "Lead Learning Guide and educator opportunities" },
      { label: "Coach Training", href: "/international-coach-training", icon: GraduationCap, desc: "Professional ESL and STEAM development" },
    ],
  },
];

export const EXISTING_FAMILIES: NavigationGroup = {
  label: "Student Hub", labelEs: "Centro del estudiante", href: "/student-dashboard",
  children: [
    { label: "Student courses", labelEs: "Cursos del estudiante", href: "https://uni1starstimeback.click/login", icon: LayoutDashboard, desc: "Course dashboard for enrolled students, not application status", descEs: "Cursos para estudiantes inscritos; no es el estado de tu solicitud", external: true },
    ...ORIGINAL_LINKS[1].children,
    { label: "Choose STEAM Tracks", href: "/track-selection", icon: ClipboardCheck, desc: "Select preferred afternoon learning tracks" },
    { label: "School-code access", labelEs: "Acceso con código escolar", href: "/student-software", icon: BookOpen, desc: "Typebridge · StarNet Quest · Amoxcalli", descEs: "Typebridge · StarNet Quest · Amoxcalli" },
  ],
};

export const NAV_LINKS: readonly NavigationGroup[] = [
  { ...ORIGINAL_LINKS[0], children: [...ORIGINAL_LINKS[0].children, ...ORIGINAL_LINKS[1].children.filter(item => ["/athletics", "/worldschool", "https://liotacamps.com"].includes(item.href))] },
  { label: "Campuses", labelEs: "Campus", href: "/#campuses", children: [
    { label: "Mérida", labelEs: "Mérida", href: "/#campus-merida", icon: MapPin, desc: "Conkal, Yucatán, Mexico", descEs: "Conkal, Yucatán, México" },
    { label: "Denver", labelEs: "Denver", href: "/#campus-denver", icon: MapPin, desc: "Colorado, USA", descEs: "Colorado, EE. UU." },
  ] },
  { ...ORIGINAL_LINKS[2], children: ORIGINAL_LINKS[2].children.filter(item => item.href !== "/track-selection") },
  { ...ORIGINAL_LINKS[3], children: [...ORIGINAL_LINKS[3].children,
    { label: "Contact", href: "/contact", icon: HeartHandshake },
  ] },
];

export function NavigationLinks({ group, onNavigate }: { group: NavigationGroup; onNavigate: () => void }) {
  const { language } = useLanguage();
  return <ul className="public-nav-links">
    {group.children.map(child => <li key={`${child.label}-${child.href}`}>
      {child.external ? <a href={child.href} target="_blank" rel="noopener noreferrer" onClick={onNavigate}>
        <child.icon aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span><span className="block font-semibold">{navigationLabel(child, language)}<span className="sr-only">{language === "es" ? " (abre en otra pestaña)" : " (opens in a new tab)"}</span></span><span className="public-nav-description">{navigationDescription(child, language)}</span></span>
      </a> : child.href.includes("#") ? <a href={child.href} onClick={onNavigate}>
        <child.icon aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span><span className="block font-semibold">{navigationLabel(child, language)}</span><span className="public-nav-description">{navigationDescription(child, language)}</span></span>
      </a> : <Link href={child.href} onClick={onNavigate}>
        <child.icon aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span><span className="block font-semibold">{navigationLabel(child, language)}</span><span className="public-nav-description">{navigationDescription(child, language)}</span></span>
      </Link>}
    </li>)}
  </ul>;
}

export default function NavBar() {
  const { language } = useLanguage();
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const desktopTrigger = useRef<HTMLButtonElement | null>(null);
  const closeMenus = () => { setOpen(false); setActiveDropdown(null); releasePublicOverlay("navigation"); };
  const changeMobileMenu = (next: boolean) => {
    setOpen(next); setActiveDropdown(null);
    if (next) claimPublicOverlay("navigation", () => { setOpen(false); setActiveDropdown(null); });
    else releasePublicOverlay("navigation");
  };
  const toggleDropdown = (label: string, button: HTMLButtonElement) => {
    const next = activeDropdown === label ? null : label;
    setActiveDropdown(next);
    desktopTrigger.current = button;
    if (next) claimPublicOverlay("navigation", () => { setOpen(false); setActiveDropdown(null); });
    else releasePublicOverlay("navigation");
  };
  useEffect(() => { closeMenus(); }, [location]);
  useEffect(() => () => releasePublicOverlay("navigation"), []);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)");
    const reset = () => closeMenus();
    media.addEventListener("change", reset);
    return () => media.removeEventListener("change", reset);
  }, []);
  useEffect(() => {
    if (!activeDropdown || open) return;
    const outside = (event: PointerEvent) => { if (!headerRef.current?.contains(event.target as Node)) closeMenus(); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { closeMenus(); desktopTrigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [activeDropdown, open]);
  const es = language === "es";
  const desktopGroup = (group: NavigationGroup, utility = false) => <div key={group.label} className={`public-nav-group ${utility ? "public-nav-family-group" : ""}`} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null) && activeDropdown === group.label) closeMenus();
  }}>
    <button type="button" aria-expanded={activeDropdown === group.label} aria-controls={`desktop-${group.label.replaceAll(" ", "-")}`} onClick={event => toggleDropdown(group.label, event.currentTarget)}>
      {navigationLabel(group, language)}<ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
    </button>
    {activeDropdown === group.label && <div className="public-nav-dropdown" id={`desktop-${group.label.replaceAll(" ", "-")}`}><NavigationLinks group={group} onNavigate={closeMenus} /></div>}
  </div>;

  return <header ref={headerRef} lang={language} translate="no" className="notranslate public-site-nav" data-public-menu-open={open || activeDropdown !== null ? "true" : "false"}>
    <div className="public-nav-bar">
      <Link href="/" className="public-nav-brand" aria-label={es ? "Universal One · Inicio" : "Universal One · Home"}>
        <img src="/manus-storage/uoia_logo_full_e7bcd73a.webp" width="40" height="40" alt="" />
        <span><strong>Universal One</strong><small>{es ? "ACADEMIA INTERNACIONAL" : "INTERNATIONAL ACADEMY"}</small></span>
      </Link>
      {/* Desktop Nav */}
      <nav aria-label={es ? "Navegación principal" : "Main navigation"} className="public-desktop-nav">
        {NAV_LINKS.map(group => desktopGroup(group))}
      </nav>
      <div className="public-nav-actions">
        <div className="public-desktop-family">{desktopGroup(EXISTING_FAMILIES, true)}</div>
        {/* Navigation uses the sliding pill; other language selectors retain their existing appearance. */}
        <LanguageSwitcher variant="navigation" />
        <Link href="/apply" className="public-nav-admissions">{es ? "Conoce Admisiones" : "Explore admissions"}</Link>
        <Dialog.Root open={open} onOpenChange={changeMobileMenu}>
          <Dialog.Trigger asChild><button type="button" className="public-menu-toggle" aria-label={es ? "Abrir menú" : "Open menu"}><Menu aria-hidden="true" className="h-5 w-5" /><span className="sr-only">{es ? "Menú" : "Menu"}</span></button></Dialog.Trigger>
          {/* Mobile Menu: Radix owns focus containment, Escape and focus restoration. */}
          <Dialog.Portal>
            <Dialog.Overlay className="public-menu-backdrop" />
            <Dialog.Content className="public-mobile-menu" lang={language} translate="no">
              <div className="public-mobile-menu-header"><Dialog.Title>{es ? "Explora Universal One" : "Explore Universal One"}</Dialog.Title><Dialog.Close className="public-menu-close" aria-label={es ? "Cerrar menú" : "Close menu"}><X aria-hidden="true" className="h-5 w-5" /></Dialog.Close></div>
              <Dialog.Description className="sr-only">{es ? "Programas, campus, admisiones y recursos del Centro del estudiante." : "Programs, campuses, admissions, and Student Hub resources."}</Dialog.Description>
              <LanguageSwitcher variant="navigation" />
              <nav aria-label={es ? "Navegación principal móvil" : "Mobile main navigation"}>
                {NAV_LINKS.map(group => <div key={group.label} className="public-mobile-group">
                  <button type="button" aria-expanded={activeDropdown === group.label} aria-controls={`mobile-${group.label}`} onClick={() => setActiveDropdown(activeDropdown === group.label ? null : group.label)}>{navigationLabel(group, language)}<ChevronDown aria-hidden="true" className="h-4 w-4" /></button>
                  {activeDropdown === group.label && <div id={`mobile-${group.label}`}><NavigationLinks group={group} onNavigate={closeMenus} /></div>}
                </div>)}
              </nav>
              <section className="public-mobile-families" aria-labelledby="mobile-family-heading"><h2 id="mobile-family-heading">{navigationLabel(EXISTING_FAMILIES, language)}</h2><NavigationLinks group={EXISTING_FAMILIES} onNavigate={closeMenus} /></section>
              <Link href="/apply" onClick={closeMenus} className="public-nav-admissions">{es ? "Conoce Admisiones" : "Explore admissions"}</Link>
              <Link href="/portal" onClick={closeMenus} className="public-status-link">{es ? "¿Ya enviaste tu solicitud? Consulta su estado" : "Already applied? Check application status"}</Link>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </div>
  </header>;
}
