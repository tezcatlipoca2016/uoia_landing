import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Menu, X, ChevronDown, Globe, Zap, Award, BookOpen, Users, Camera, Settings, Star, Trophy, Tent, GraduationCap, ClipboardCheck, Calendar, ShoppingBag, HeartHandshake, BarChart3, Leaf, LayoutDashboard, Vote } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { STUDENT_COUNCIL_VOTING_URL } from "@/lib/studentCouncilVoting";

const NAV_LINKS = [
  {
    label: "Programs",
    href: "#",
    children: [
      { label: "AI Academy", href: "/ai-academy", icon: BookOpen, desc: "AI-supported learning blocks and STEAM electives", featured: true },
      { label: "STEAM Curriculum", href: "/steam-curriculum", icon: Zap, desc: "Science, technology, engineering, arts, and math" },
      { label: "UNI Forex Course", labelEs: "Curso UNI Forex", href: "https://uniforex-gwqvmkys.manus.space/", icon: BarChart3, desc: "Student financial literacy · education, not trading advice", descEs: "Educación financiera · no es asesoría de inversión", external: true },
      { label: "Polyglot & LIOTA", href: "/polyglot", icon: Globe, desc: "Multilingual learning with the LIOTA partnership" },
      { label: "English Placement", href: "/english-placement", icon: ClipboardCheck, desc: "Age-appropriate English level guidance" },
      { label: "Skateboard Academy", labelEs: "Academia de Skate", href: "/skateboard-academy", icon: Trophy, desc: "NIIK Skate partnership · Friday & Saturday public classes", descEs: "En alianza con NIIK Skate · viernes y sábados abiertos al público" },
    ],
  },
  {
    label: "Student Life",
    href: "#",
    children: [
      { label: "Student Dashboard", labelEs: "Panel del estudiante", href: "/student-dashboard", icon: LayoutDashboard, desc: "All student courses and community resources in one place", descEs: "Cursos y recursos de la comunidad en un solo lugar" },
      { label: "Student Council Voting", labelEs: "Votación del Consejo Estudiantil", href: STUDENT_COUNCIL_VOTING_URL, icon: Vote, desc: "Special voting · use your student ID and private voting code", descEs: "Votación especial · usa tu ID de estudiante y código privado", external: true },
      { label: "Learning Software & Licenses", labelEs: "Software educativo y licencias", href: "/learning-software", icon: BookOpen, desc: "Tools & licenses · Typebridge, StarNet Quest, Amoxcalli, Numera, UNI Forex & UNI1 Stars", descEs: "Herramientas y licencias · Typebridge, StarNet Quest, Amoxcalli, Numera, UNI Forex y UNI1 Stars" },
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
      { label: "Schedule a Visit", href: "/schedule-visit", icon: Calendar, desc: "Book a campus tour with Admissions", featured: true },
      { label: "New Family Guide", href: "/new-family", icon: HeartHandshake, desc: "Downloads, tour guidance, and next steps" },
      { label: "Start an Application", href: "/apply", icon: GraduationCap, desc: "Begin your family’s UOIA application" },
      { label: "Complete Enrollment", labelEs: "Completar inscripción", href: "/enrollment", icon: ClipboardCheck, desc: "Verify your email, upload required documents, and submit your full file", descEs: "Verifica tu correo, sube documentos y envía el expediente completo" },
      { label: "Scholarships & Becas", href: "/apply#scholarships", icon: Award, desc: "Merit, need-based, athletic, and sibling support" },
      { label: "Choose STEAM Tracks", href: "/track-selection", icon: ClipboardCheck, desc: "Select preferred afternoon learning tracks" },
      { label: "Track an Application", href: "/portal", icon: ClipboardCheck, desc: "Check your application progress" },
    ],
  },
  {
    label: "About",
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
  { label: "Contact", href: "/contact" },
];

export default function NavBar() {
  const { user } = useAuth();
  const isAdminOrStaff = user?.role === "admin";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [location] = useLocation();
  const { language, switchLanguage, t } = useLanguage();
  const togglePublicLanguage = () => {
    const nextLanguage = language === "en" ? "es" : "en";
    switchLanguage(nextLanguage);
  };

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    setOpen(false);
    setActiveDropdown(null);
  }, [location]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-slate-900/98 backdrop-blur-xl shadow-2xl border-b border-white/10" : "bg-slate-900/80 backdrop-blur-md border-b border-white/5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer group">
              <img
                src="/manus-storage/uoia_logo_full_e7bcd73a.webp"
                alt="Universal One International Academy Logo"
                className="w-10 h-10 rounded-xl object-contain shadow-lg group-hover:shadow-teal-500/30 transition-all"
              />
              <div className="hidden sm:block">
                <div className="text-white font-black text-sm leading-tight">Universal One</div>
                <div className="text-teal-400 text-xs font-semibold tracking-wider">INTERNATIONAL ACADEMY</div>
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <div
                key={link.label}
                className="relative"
                onMouseEnter={() => link.children && setActiveDropdown(link.label)}
                onMouseLeave={() => setActiveDropdown(null)}
                onFocus={() => link.children && setActiveDropdown(link.label)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActiveDropdown(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setActiveDropdown(null);
                }}
              >
                {link.children ? (
                  <button
                    type="button"
                    aria-expanded={activeDropdown === link.label}
                    onClick={() => setActiveDropdown(link.label)}
                    className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      location.startsWith(link.href) && link.href !== "#"
                        ? "text-teal-400 bg-teal-500/10"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {link.label}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${activeDropdown === link.label ? "rotate-180" : ""}`} />
                  </button>
                ) : (
                  <Link href={link.href}>
                    <span
                      className={`flex items-center px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                        location === link.href
                          ? "text-teal-400 bg-teal-500/10"
                          : "text-white/80 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      {link.label}
                    </span>
                  </Link>
                )}

                {/* Dropdown */}
                <AnimatePresence>
                  {link.children && activeDropdown === link.label && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 mt-2 w-72 bg-slate-800/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                    >
                      {link.children.map(child => (
                        (child as any).external ? (
                          <a key={child.label} href={child.href} target="_blank" rel="noopener noreferrer">
                            <div className={`flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition-colors cursor-pointer group ${
                              (child as any).featured ? "border-t border-amber-500/20 bg-amber-500/5" : ""
                            }`}>
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                                (child as any).featured
                                  ? "bg-amber-500/20 group-hover:bg-amber-500/30"
                                  : "bg-teal-500/20 group-hover:bg-teal-500/30"
                              }`}>
                                <child.icon className={`w-4 h-4 ${ (child as any).featured ? "text-amber-400" : "text-teal-400" }`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span translate={child.label === "UNI1 Stars FC" || child.label === "UNI Forex Course" || child.label === "Student Council Voting" ? "no" : undefined} className={child.label === "UNI1 Stars FC" || child.label === "UNI Forex Course" || child.label === "Student Council Voting" ? "notranslate text-white text-sm font-semibold" : "text-white text-sm font-semibold"}>{language === "es" && "labelEs" in child ? child.labelEs : child.label}</span>
                                  {(child as any).featured && (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase tracking-wide leading-none">
                                      Featured
                                    </span>
                                  )}
                                </div>
                                <div translate={child.label === "UNI Forex Course" || child.label === "Student Council Voting" ? "no" : undefined} className={`text-white/40 text-xs mt-0.5 ${child.label === "UNI Forex Course" || child.label === "Student Council Voting" ? "notranslate" : ""}`}>{language === "es" && "descEs" in child ? child.descEs : child.label === "UNI1 Stars FC" && language === "es" ? "Lecciones de fútbol y juegos para jóvenes jugadores" : child.desc}</div>
                              </div>
                            </div>
                          </a>
                        ) : (
                          <Link key={child.label} href={child.href}>
                            <div className="flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition-colors cursor-pointer group">
                              <div className="w-8 h-8 bg-teal-500/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-teal-500/30 transition-colors">
                                <child.icon className="w-4 h-4 text-teal-400" />
                              </div>
                              <div>
                                <div translate={child.href === "/worldschool" || child.href === "/student-dashboard" || child.href === "/learning-software" ? "no" : undefined} className={child.href === "/worldschool" || child.href === "/student-dashboard" || child.href === "/learning-software" ? "notranslate text-white text-sm font-semibold" : "text-white text-sm font-semibold"}>{language === "es" && "labelEs" in child ? child.labelEs : child.label}</div>
                                <div translate={child.href === "/student-dashboard" || child.href === "/learning-software" ? "no" : undefined} className={`text-white/40 text-xs mt-0.5 ${child.href === "/student-dashboard" || child.href === "/learning-software" ? "notranslate" : ""}`}>{language === "es" && "descEs" in child ? child.descEs : child.href === "/worldschool" && language === "es" ? "Nuestra eco-comunidad · Hub Conkal en desarrollo" : child.desc}</div>
                              </div>
                            </div>
                          </Link>
                        )
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </nav>

          {/* CTA + Mobile Toggle */}
          <div className="flex items-center gap-3">
            {/* Language Toggle */}
            <button
              onClick={togglePublicLanguage}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 text-white/80 hover:text-white hover:bg-white/10 text-xs font-bold transition-all"
              title={language === "en" ? "Cambiar a Español" : "Switch to English"}
            >
              <Globe className="w-3.5 h-3.5" />
              {t("nav.lang")}
            </button>
            {isAdminOrStaff && (
              <Link href="/cms">
                <Button
                  size="sm"
                  variant="outline"
                  className="hidden sm:flex border-white/20 text-white/80 hover:text-white hover:bg-white/10 gap-1.5"
                >
                  <Settings className="w-3.5 h-3.5" />
                  CMS
                </Button>
              </Link>
            )}
            <a
              href="https://uni1starstimeback.click/login"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex"
            >
              <Button
                size="sm"
                variant="outline"
                className="border-yellow-400/60 text-yellow-300 hover:text-yellow-200 hover:bg-yellow-500/10 gap-1.5 font-bold"
              >
                <Star className="w-3.5 h-3.5" />
                Student Portal
              </Button>
            </a>
            <Link href="/apply">
              <Button
                size="sm"
                className="hidden sm:flex bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold shadow-lg hover:shadow-teal-500/30 transition-all"
              >
                {t("nav.enroll")}
              </Button>
            </Link>
            <button
              className="lg:hidden w-10 h-10 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-all"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-slate-900/98 backdrop-blur-xl border-t border-white/10 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {NAV_LINKS.map(link => (
                <div key={link.label}>
                  {link.children ? (
                    <>
                      <button
                        type="button"
                        aria-expanded={activeDropdown === link.label}
                        className="w-full flex items-center justify-between px-4 py-3 text-white/80 hover:text-white hover:bg-white/5 rounded-xl text-sm font-semibold transition-all"
                        onClick={() => setActiveDropdown(activeDropdown === link.label ? null : link.label)}
                      >
                        {link.label}
                        <ChevronDown className={`w-4 h-4 transition-transform ${activeDropdown === link.label ? "rotate-180" : ""}`} />
                      </button>
                      <AnimatePresence>
                        {activeDropdown === link.label && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="ml-4 space-y-1 overflow-hidden"
                          >
                            {link.children.map(child => (
                              (child as any).external ? (
                                <a key={child.label} href={child.href} target="_blank" rel="noopener noreferrer">
                                  <div className={`flex items-center gap-3 px-4 py-2.5 hover:text-white rounded-xl text-sm transition-all cursor-pointer ${
                                    (child as any).featured
                                      ? "text-amber-300 hover:bg-amber-500/10"
                                      : "text-white/60 hover:bg-white/5"
                                  }`}>
                                    <child.icon className={`w-4 h-4 flex-shrink-0 ${ (child as any).featured ? "text-amber-400" : "text-teal-400" }`} />
                                    <div>
                                      <span translate={child.label === "UNI1 Stars FC" || child.label === "UNI Forex Course" || child.label === "Student Council Voting" ? "no" : undefined} className={child.label === "UNI1 Stars FC" || child.label === "UNI Forex Course" || child.label === "Student Council Voting" ? "notranslate" : undefined}>{language === "es" && "labelEs" in child ? child.labelEs : child.label}</span>
                                      {child.label === "Student Council Voting" && (
                                        <p translate="no" className="notranslate mt-1 text-xs leading-5 text-white/40">{language === "es" && "descEs" in child ? child.descEs : child.desc}</p>
                                      )}
                                    </div>
                                    {(child as any).featured && (
                                      <span className="ml-1 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase tracking-wide leading-none">
                                        Featured
                                      </span>
                                    )}
                                  </div>
                                </a>
                              ) : (
                                <Link key={child.label} href={child.href}>
                                  <div className="flex items-center gap-3 px-4 py-2.5 text-white/60 hover:text-white hover:bg-white/5 rounded-xl text-sm transition-all cursor-pointer">
                                    <child.icon className="w-4 h-4 text-teal-400 flex-shrink-0" />
                                    <span translate={child.href === "/worldschool" || child.href === "/student-dashboard" || child.href === "/learning-software" ? "no" : undefined} className={child.href === "/worldschool" || child.href === "/student-dashboard" || child.href === "/learning-software" ? "notranslate" : undefined}>{language === "es" && "labelEs" in child ? child.labelEs : child.label}</span>
                                  </div>
                                </Link>
                              )
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  ) : (
                    <Link href={link.href}>
                      <div className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        location === link.href ? "text-teal-400 bg-teal-500/10" : "text-white/80 hover:text-white hover:bg-white/5"
                      }`}>
                        {link.label}
                      </div>
                    </Link>
                  )}
                </div>
              ))}
              <div className="pt-3 border-t border-white/10 space-y-2">
                {/* Language toggle in mobile menu */}
                <button
                  onClick={() => switchLanguage(language === "en" ? "es" : "en")}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/20 text-white/80 hover:text-white hover:bg-white/5 text-sm font-semibold transition-all"
                >
                  <Globe className="w-4 h-4" />
                  {language === "en" ? "🇲🇽 Cambiar a Español" : "🇺🇸 Switch to English"}
                </button>
                {isAdminOrStaff && (
                  <Link href="/cms">
                    <Button variant="outline" className="w-full border-white/20 text-white/80 hover:text-white hover:bg-white/10 gap-2">
                      <Settings className="w-4 h-4" />
                      CMS Dashboard
                    </Button>
                  </Link>
                )}
                <a
                  href="https://uni1starstimeback.click/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button variant="outline" className="w-full border-yellow-400/60 text-yellow-300 hover:text-yellow-200 hover:bg-yellow-500/10 gap-2 font-bold">
                    <Star className="w-4 h-4" />
                    Student Portal
                  </Button>
                </a>
                <Link href="/apply">
                  <Button className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-bold">
                    {t("nav.enroll")}
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
