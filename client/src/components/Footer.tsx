import { MapPin, Phone, Mail, Clock, Globe, Facebook, Instagram, Youtube } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { language } = useLanguage();

  return (
    <footer className="bg-slate-900 border-t border-white/10 text-white">
      {/* Main footer grid */}
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

        {/* Column 1: Brand */}
        <div className="lg:col-span-1">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center font-black text-white text-sm flex-shrink-0">U</div>
            <div>
              <div className="font-black text-white text-sm leading-tight">Universal One</div>
              <div className="text-teal-400 text-xs font-semibold uppercase tracking-wide">International Academy</div>
            </div>
          </div>
          <p className="text-white/50 text-sm leading-relaxed mb-6">
            Empowering the next generation of Knowledge Seekers through S.T.E.A.M. innovation, global citizenship, and creative leadership.
          </p>
          {/* Social links */}
          <div className="flex gap-3">
            <a href="https://www.facebook.com/universaloneacademy" target="_blank" rel="noopener noreferrer"
              className="w-9 h-9 bg-white/5 hover:bg-blue-600/30 border border-white/10 rounded-lg flex items-center justify-center transition-colors group">
              <Facebook className="w-4 h-4 text-white/50 group-hover:text-blue-400" />
            </a>
            <a href="https://www.instagram.com/uone.international.academy/" target="_blank" rel="noopener noreferrer"
              className="w-9 h-9 bg-white/5 hover:bg-pink-600/30 border border-white/10 rounded-lg flex items-center justify-center transition-colors group">
              <Instagram className="w-4 h-4 text-white/50 group-hover:text-pink-400" />
            </a>
            <a href="https://www.youtube.com/@universalonemerida" target="_blank" rel="noopener noreferrer"
              className="w-9 h-9 bg-white/5 hover:bg-red-600/30 border border-white/10 rounded-lg flex items-center justify-center transition-colors group">
              <Youtube className="w-4 h-4 text-white/50 group-hover:text-red-400" />
            </a>
            <a href="https://universaloneacademy.com" target="_blank" rel="noopener noreferrer"
              className="w-9 h-9 bg-white/5 hover:bg-teal-600/30 border border-white/10 rounded-lg flex items-center justify-center transition-colors group">
              <Globe className="w-4 h-4 text-white/50 group-hover:text-teal-400" />
            </a>
          </div>
        </div>

        {/* Column 2: Contact & Location */}
        <div>
          <h3 className="text-white font-black text-sm uppercase tracking-widest mb-5">Contact & Location</h3>
          <div className="space-y-4">
            <a
              href="https://maps.google.com/?q=Calle+18+101,+97345+Conkal,+Yucatán,+Mexico"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 text-white/60 hover:text-teal-400 transition-colors group"
            >
              <div className="w-8 h-8 bg-teal-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-teal-500/20 transition-colors">
                <MapPin className="w-4 h-4 text-teal-400" />
              </div>
              <div>
                <div className="text-xs text-white/40 uppercase tracking-wider mb-0.5">Address</div>
                <div className="text-sm font-semibold text-white/80 group-hover:text-teal-300">Calle 18 101, 97345</div>
                <div className="text-sm text-white/60">Conkal, Yucatán, México</div>
                <div className="text-xs text-white/40 mt-0.5">13 km from Mérida</div>
              </div>
            </a>

            <a
              href="tel:+19901014135"
              className="flex items-start gap-3 text-white/60 hover:text-teal-400 transition-colors group"
            >
              <div className="w-8 h-8 bg-teal-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-teal-500/20 transition-colors">
                <Phone className="w-4 h-4 text-teal-400" />
              </div>
              <div>
                <div className="text-xs text-white/40 uppercase tracking-wider mb-0.5">Phone</div>
                <div className="text-sm font-semibold text-white/80 group-hover:text-teal-300">990 101 4135</div>
              </div>
            </a>

            <a
              href="mailto:admissions@universaloneacademy.com"
              className="flex items-start gap-3 text-white/60 hover:text-teal-400 transition-colors group"
            >
              <div className="w-8 h-8 bg-teal-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-teal-500/20 transition-colors">
                <Mail className="w-4 h-4 text-teal-400" />
              </div>
              <div>
                <div className="text-xs text-white/40 uppercase tracking-wider mb-0.5">Email</div>
                <div className="text-sm font-semibold text-white/80 group-hover:text-teal-300">admissions@universaloneacademy.com</div>
              </div>
            </a>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-teal-500/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <Clock className="w-4 h-4 text-teal-400" />
              </div>
              <div>
                <div className="text-xs text-white/40 uppercase tracking-wider mb-0.5">Office hours</div>
                <div className="text-sm font-semibold text-white/80">Mon – Fri: 8:00 AM – 5:00 PM</div>
                <div className="notranslate text-xs text-white/60 mt-1.5 leading-5" translate="no">{language === "es" ? "Clases públicas de skate: viernes y sábados. Consulta horarios y disponibilidad con el equipo." : "Public skate classes: Friday & Saturday. Confirm session times and availability with the team."}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Quick Links */}
        <div>
          <h3 className="text-white font-black text-sm uppercase tracking-widest mb-5">Quick Links</h3>
          <ul className="space-y-2.5">
            {[
              { label: "Home", href: "/" },
              { label: language === "es" ? "Panel del estudiante" : "Student Dashboard", href: "/student-dashboard" },
              { label: language === "es" ? "Software educativo y licencias" : "Learning Software & Licenses", href: "/learning-software" },
              { label: "AI Academy", href: "/ai-academy" },
              { label: "Polyglot Program", href: "/polyglot" },
              { label: "Athletics", href: "/athletics" },
              { label: language === "es" ? "Academia de Skate" : "Skateboard Academy", href: "/skateboard-academy" },
              { label: "Worldschool Yucatán", href: "/worldschool" },
              { label: "Blog & News", href: "/blog" },
              { label: "About Us", href: "/about" },
              { label: "Media Gallery", href: "/media" },
              { label: "Contact", href: "/contact" },
            ].map(link => (
              <li key={link.label}>
                <Link href={link.href}>
                  <span translate={link.href === "/worldschool" || link.href === "/student-dashboard" || link.href === "/skateboard-academy" || link.href === "/learning-software" ? "no" : undefined} className={`text-white/50 hover:text-teal-400 text-sm transition-colors cursor-pointer ${link.href === "/worldschool" || link.href === "/student-dashboard" || link.href === "/skateboard-academy" || link.href === "/learning-software" ? "notranslate" : ""}`}>
                    {link.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Admissions */}
        <div>
          <h3 className="text-white font-black text-sm uppercase tracking-widest mb-5">Admissions</h3>
          <ul className="space-y-2.5 mb-6">
            {[
              { label: "Apply Now", href: "/apply" },
              { label: "Track Application", href: "/portal" },
              { label: "Scholarships", href: "/apply#scholarships" },
              { label: "Tuition & Fees", href: "/apply#tuition" },
              { label: "Student Portal", href: "https://uni1starstimeback.click/login", external: true },
            ].map(link => (
              <li key={link.label}>
                {link.external ? (
                  <a href={link.href} target="_blank" rel="noopener noreferrer"
                    className="text-white/50 hover:text-yellow-400 text-sm transition-colors flex items-center gap-1.5">
                    ⭐ {link.label}
                  </a>
                ) : (
                  <Link href={link.href}>
                    <span className="text-white/50 hover:text-teal-400 text-sm transition-colors cursor-pointer">
                      {link.label}
                    </span>
                  </Link>
                )}
              </li>
            ))}
          </ul>

          {/* CTA */}
          <a
            href="/apply"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all hover:scale-105 shadow-lg shadow-teal-500/20"
          >
            Apply for Admission →
          </a>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-white/30 text-xs text-center sm:text-left">
            © {currentYear} Universal One International Academy. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-white/30 hover:text-white/60 text-xs transition-colors">Privacy Policy</Link>
            <a href="/contact" className="text-white/30 hover:text-white/60 text-xs transition-colors">Terms of Service</a>
            <a href="https://universaloneacademy.com" className="text-white/30 hover:text-teal-400 text-xs transition-colors">universaloneacademy.com</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
