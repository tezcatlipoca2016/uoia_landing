import { Facebook, Instagram, Youtube, Globe, MapPin, Mail, Phone } from "lucide-react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { NAV_LINKS, EXISTING_FAMILIES, type NavigationGroup } from "@/components/NavBar";
import { navigationLabel } from "@/lib/navigationLocalization";
import NewsletterPopup from "@/components/NewsletterPopup";

export default function Footer() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const [location] = useLocation();
  const groupLinks = (group: NavigationGroup) => <ul>{group.children.map(item => <li key={`${item.label}-${item.href}`}><a href={item.href} {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{navigationLabel(item, language)}{item.external && <span className="sr-only">{isSpanish ? " (abre en otra pestaña)" : " (opens in a new tab)"}</span>}</a></li>)}</ul>;

  return <footer className="public-site-footer notranslate" lang={language} translate="no">
    {location === "/" && <div className="container"><NewsletterPopup inline /></div>}
    <div className="container public-footer-contact">
      <div><a href="/" className="public-footer-brand">Universal One<span>{isSpanish ? "Academia Internacional" : "International Academy"}</span></a><p>{isSpanish ? "Aprendizaje personal, idiomas y comunidad internacional. Conoce nuestras rutas en Mérida y Denver." : "Personal learning, languages, and international community. Explore our pathways in Mérida and Denver."}</p>
        <p><a href={isSpanish ? "https://liotacamps.com/" : "https://liotacamps.com/en"} className="inline-flex min-h-11 items-center underline underline-offset-4">{isSpanish ? "Campamento de Invierno en Conkal, cerca de Mérida" : "Winter Camp for Kids in Conkal, near Mérida"}</a></p>
        <div className="public-footer-socials">{[
          { href: "https://www.facebook.com/universaloneacademy", title: "Facebook", Icon: Facebook },
          { href: "https://www.instagram.com/uone.international.academy/", title: "Instagram", Icon: Instagram },
          { href: "https://www.youtube.com/@universalonemerida", title: "YouTube", Icon: Youtube },
          { href: "https://universaloneacademy.com", title: isSpanish ? "Sitio web oficial" : "Official website", Icon: Globe },
        ].map(({ href, title, Icon }) => <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Universal One · ${title}`}><Icon aria-hidden="true" className="h-5 w-5" /></a>)}</div>
      </div>
      <section aria-labelledby="footer-contact-heading"><h2 id="footer-contact-heading">{isSpanish ? "Habla con Admisiones" : "Talk with Admissions"}</h2>
        <a href="https://maps.google.com/?q=Calle+18+101,+97345+Conkal,+Yucatán,+Mexico" target="_blank" rel="noopener noreferrer"><MapPin aria-hidden="true" className="h-4 w-4 shrink-0" /><span>Calle 18 101, 97345 Conkal, Yucatán, México<br /><small>{isSpanish ? "A 13 km de Mérida" : "13 km from Mérida"}</small></span></a>
        <a href="tel:+529901014135"><Phone aria-hidden="true" className="h-4 w-4 shrink-0" />990 101 4135</a>
        <a href="mailto:admissions@universaloneacademy.com"><Mail aria-hidden="true" className="h-4 w-4 shrink-0" /><span className="break-all">admissions@universaloneacademy.com</span></a>
        <p>{isSpanish ? "Lun–vie: 8:00 AM–5:00 PM" : "Mon–Fri: 8:00 AM–5:00 PM"}</p><p>{isSpanish ? "Clases públicas de skate: viernes y sábados. Consulta horarios y disponibilidad con el equipo." : "Public skate classes: Friday & Saturday. Confirm session times and availability with the team."}</p>
      </section>
    </div>
    <nav className="container public-footer-groups" aria-label={isSpanish ? "Enlaces del sitio" : "Site links"}>{NAV_LINKS.map(group => <section key={group.label}><h2>{navigationLabel(group, language)}</h2>{groupLinks(group)}{group.label === "Admissions" && <ul><li><a href="/apply#tuition">{isSpanish ? "Ver colegiaturas y cuotas" : "View tuition and fees"}</a></li></ul>}</section>)}</nav>
    <section id="existing-families" className="container public-footer-families" aria-labelledby="footer-families-heading"><div><h2 id="footer-families-heading">{navigationLabel(EXISTING_FAMILIES, language)}</h2><p>{isSpanish ? "Cursos y recursos de estudiantes inscritos, separados del seguimiento de admisiones." : "Courses and resources for enrolled students, separate from admissions status."}</p><p>{isSpanish ? "El código escolar cubre exactamente Typebridge, StarNet Quest y Amoxcalli." : "The school code covers exactly Typebridge, StarNet Quest, and Amoxcalli."}</p></div>{groupLinks(EXISTING_FAMILIES)}</section>
    <div className="container public-footer-bottom"><p>© {new Date().getFullYear()} Universal One International Academy. {isSpanish ? "Todos los derechos reservados." : "All rights reserved."}</p><div><a href="/privacy">{isSpanish ? "Aviso de privacidad" : "Privacy policy"}</a><a href="/contact">{isSpanish ? "Contacto y consultas" : "Contact and enquiries"}</a><a href="https://universaloneacademy.com">universaloneacademy.com</a></div></div>
  </footer>;
}
