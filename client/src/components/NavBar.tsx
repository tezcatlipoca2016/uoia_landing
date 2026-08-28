import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Menu, X, ChevronDown, Globe, Zap, Award, BookOpen, Users, Mail, Youtube, Instagram, Facebook, Music2, Camera, Settings, Star, Trophy, Tent, Snowflake, Sun, Dumbbell, GraduationCap, ClipboardCheck, Calendar } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  {
    label: "Academy",
    href: "#",
    children: [
      { label: "AI Academy", href: "/ai-academy", icon: BookOpen, desc: "Pomodoro learning blocks + 9 STEAM electives", featured: true },
      { label: "STEAM Curriculum", href: "/steam-curriculum", icon: Zap, desc: "Science, Technology, Engineering, Arts & Math" },
      { label: "Polyglot Program", href: "/polyglot", icon: Globe, desc: "Multilingual education powered by LIOTA Institute" },
      { label: "English Level Check", href: "/english-placement", icon: ClipboardCheck, desc: "Original UOIA placement guidance · A1–C2" },
      { label: "ESL & STEAM Coach Training", href: "/international-coach-training", icon: GraduationCap, desc: "5 months in Mérida + eligible U.S. campus residency" },
    ],
  },
  {
    label: "Athletics",
    href: "/athletics",
    children: [
      { label: "Gap Year Program", href: "/gap-year", icon: Award, desc: "Dallas · Denver · Mérida" },
      { label: "Global Training Hubs", href: "/athletics", icon: Globe, desc: "Dallas, Denver, Vienna, Mérida" },
      { label: "Residency Sports VIP", href: "https://residencysports.vip/", icon: Trophy, desc: "Elite sports residency & recruitment platform", external: true, featured: true },
    ],
  },
  {
    label: "Camps",
    href: "https://liotacamps.com",
    children: [
      { label: "Summer Camp", href: "https://liotacamps.com/#precios", icon: Sun, desc: "2 or 5 weeks · Ages 4–18 · Art, STEM, Sports & Gaming", external: true },
      { label: "Winter Camp 2026", href: "https://liotacamps.com/#invierno", icon: Snowflake, desc: "Dec 17 – Jan 4 · 4 weeks of holiday fun", external: true },
      { label: "FTI Football Bowl", href: "https://liotacamps.com/#futbol-americano", icon: Dumbbell, desc: "Dec 18–21 · USA vs México · 10U, 12U, 14U", external: true },
      { label: "View All Camps", href: "https://liotacamps.com", icon: Tent, desc: "liotacamps.com — 10 years of unforgettable summers", external: true, featured: true },
    ],
  },
  {
    label: "Apply",
    href: "/apply",
    children: [
      { label: "Start Application", href: "/apply", icon: GraduationCap, desc: "Begin your UOIA admissions application" },
      { label: "Scholarships & Becas", href: "/apply#scholarships", icon: Award, desc: "Explore merit, need-based, athletic, and sibling support" },
      { label: "Choose STEAM Tracks", href: "/track-selection", icon: ClipboardCheck, desc: "Parents and students select their top afternoon learning tracks" },
      { label: "Schedule a Campus Visit", href: "/schedule-visit", icon: Calendar, desc: "Book a free campus tour with Admissions" },
    ],
  },
  {
    label: "Media",
    href: "/media",
    children: [
      { label: "Gallery & Videos", href: "/media", icon: Camera, desc: "10 years of photos, videos & memories" },
      { label: "YouTube Channel", href: "https://www.youtube.com/@universalonemerida", icon: Youtube, desc: "Watch campus life & student stories", external: true },
      { label: "Instagram", href: "https://www.instagram.com/uone.international.academy/", icon: Instagram, desc: "Daily campus updates & student life", external: true },
      { label: "Facebook", href: "https://www.facebook.com/universaloneacademy", icon: Facebook, desc: "Community news & events", external: true },
      { label: "TikTok", href: "https://www.tiktok.com/@universaloneacademy", icon: Music2, desc: "Short-form highlights & reels", external: true },
    ],
  },
  {
    label: "About",
    href: "/about",
    children: [
      { label: "About Us", href: "/about", icon: Users, desc: "Our mission, team & story" },
      { label: "Blog", href: "/blog", icon: BookOpen, desc: "News, updates & insights from the academy" },
    ],
  },
  { label: "Contact", href: "/contact" },
  { label: "Track Application", href: "/portal" },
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
              >
                {link.children ? (
                  <button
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
                                  <span className="text-white text-sm font-semibold">{child.label}</span>
                                  {(child as any).featured && (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase tracking-wide leading-none">
                                      Featured
                                    </span>
                                  )}
                                </div>
                                <div className="text-white/40 text-xs mt-0.5">{child.desc}</div>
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
                                <div className="text-white text-sm font-semibold">{child.label}</div>
                                <div className="text-white/40 text-xs mt-0.5">{child.desc}</div>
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
                                    <span>{child.label}</span>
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
                                    {child.label}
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
