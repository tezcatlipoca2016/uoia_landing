import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { useLanguage } from "@/contexts/LanguageContext";
import { ChevronRight, Cookie, ExternalLink, Gift, Mail, ShieldCheck } from "lucide-react";
import { useEffect } from "react";

const CONTACT_EMAIL = "admissions@universaloneacademy.com";

const policy = {
  en: {
    eyebrow: "Privacy & family trust",
    title: "Privacy Policy",
    intro:
      "Universal One International Academy respects the privacy of students, parents, guardians, applicants, and visitors. This Policy explains the information we collect through this website, how we use it, and the choices available to families.",
    effective: "Effective date: November 9, 2026",
    contactLabel: "Privacy questions or requests",
    contactBody:
      "For questions, corrections, access requests, or to opt out of non-essential communications, contact Admissions.",
    giveaway: {
      label: "Promotion terms",
      title: "Grand Slam Giveaway & runner-up offer",
      notice: "By entering, you acknowledge that this giveaway awards one (1) full scholarship to the selected winner. Registered, non-winning participants may receive an invitation to qualify for an exclusive 72-hour runner-up offer on eligible alternative programs before regular list pricing resumes. Terms and conditions apply.",
      terms: [
        {
          heading: "One principal prize",
          body: "The Grand Slam Giveaway awards one (1) principal prize: a full scholarship for the Academy's full-time program. The campaign-specific notice will state the applicable entry period, eligibility, selection process, and any program or enrollment conditions.",
        },
        {
          heading: "Runner-up offer",
          body: "Registered participants who are not selected for the principal prize may receive an invitation to qualify for a runner-up benefit, such as a time-limited discount or partial scholarship for eligible semi-intensive or alternative programs. A runner-up invitation is not the principal prize and is subject to the terms communicated with that invitation.",
        },
        {
          heading: "Strict 72-hour window",
          body: "A runner-up offer expires seventy-two (72) calendar hours after official notice is sent by email or WhatsApp. After that window, the applicable program returns to its regular list pricing unless Universal One communicates otherwise in writing.",
        },
        {
          heading: "Organizer and platform notice",
          body: "The promotion is organized by Universal One International Academy / Language Institute of the Americas. It is not sponsored, endorsed, administered by, or associated with Meta. Participation is subject to applicable law and the campaign-specific notice.",
        },
      ],
    },
    sections: [
      {
        title: "1. Information we collect",
        paragraphs: [
          "We collect information that a parent, guardian, or visitor chooses to provide. Depending on the form, this may include a parent or guardian name, email address, phone number, a student's name and age, city or country, academic interests, program preferences, referral information, messages, and appointment or application details.",
          "The separate, email-verified full-enrollment workflow collects the applicable identity, previous-school, enrollment, vaccination, and student-support documents supplied by a parent or guardian. Conditional support records are requested only when applicable. We use them for Admissions review and enrollment administration, not public display or advertising. An initial inquiry does not require uploading these records.",
          "When a family uses a checkout option, payment processing is handled by Stripe. Universal One does not store full payment-card numbers or card security codes on this website.",
          "We also collect limited technical information automatically, such as device and browser information, pages viewed, and approximate interaction data. Public pages use the Meta Pixel for advertising measurement and campaign reporting. Meta may receive browser or cookie data according to its own privacy policy.",
        ],
      },
      {
        title: "2. How we use information",
        paragraphs: [
          "We use information to respond to inquiries, process and track admissions or scholarship requests, schedule visits, provide requested services, communicate with families, maintain our records, fulfill merchandise orders, protect the website and community, and meet legal or operational obligations.",
          "With appropriate consent or a lawful basis, we may also use contact information to share school updates, programs, events, or admissions information. Families can ask to stop non-essential marketing messages at any time.",
        ],
      },
      {
        title: "3. How information is shared",
        paragraphs: [
          "We do not sell personal information for money. We share information only when needed to operate our services—for example, with technology, hosting, email, payment, analytics, and communications providers—or when required to protect safety, comply with law, or complete a request a family has made.",
          "We do not publish student names, rosters, individual grades, or individual performance data on the public website. Any student work or community sharing is subject to the relevant consent and review process.",
        ],
      },
      {
        title: "4. Children's information",
        paragraphs: [
          "Our admissions and contact forms are intended for parents and guardians. A parent or guardian should provide information about a child and make enrollment, consent, or communication choices on the child's behalf.",
          "If you believe a child has provided personal information to us without appropriate parental involvement, please contact us so we can review and address the request.",
        ],
      },
      {
        title: "5. Cookies, analytics, and advertising",
        paragraphs: [
          "Cookies and similar technologies help the website function, remember preferences, understand website use, and measure advertising activity. The Meta Pixel may help us understand whether an advertisement led to a visit or completed inquiry. You can manage cookies through your browser settings and manage Meta advertising preferences through your Meta account settings.",
          "The full-enrollment page uses an essential, short-lived HttpOnly session cookie after email verification. The website does not load its marketing pixels, newsletter popup, or public assistant on this document-upload page. Verification codes are used for access and are not stored in general marketing or email-history messages.",
        ],
      },
      {
        title: "6. Retention and security",
        paragraphs: [
          "We retain information only for as long as reasonably necessary for the purpose for which it was collected, including admissions administration, family communications, recordkeeping, legal obligations, and resolving concerns. We use reasonable administrative, technical, and organizational measures to protect information. No internet service can guarantee absolute security.",
          "Files received through the full-enrollment workflow are encrypted before managed storage. Access to readable files is restricted to the verified family and currently authorized administrators or Admissions staff. Database records hold document metadata rather than file bytes. A complete upload means the file is ready for review; it does not certify that each record is valid or that admission is approved. Contact Admissions for correction, withdrawal, or retention requests.",
        ],
      },
      {
        title: "7. Your choices and requests",
        paragraphs: [
          "You may ask to access, correct, update, or delete certain personal information, or to stop non-essential email communications. Contact us using the address below. We may need to verify a request and may retain limited information where required or permitted by law.",
          "Families located outside Mexico or the United States may have additional privacy rights under local law. We will consider requests in accordance with applicable requirements.",
        ],
      },
      {
        title: "8. Changes to this Policy",
        paragraphs: [
          "We may update this Policy as our website, programs, or legal obligations change. The effective date at the top of this page will show when the most recent version became effective.",
        ],
      },
    ],
  },
  es: {
    eyebrow: "Privacidad y confianza familiar",
    title: "Aviso de Privacidad",
    intro:
      "Universal One International Academy respeta la privacidad de estudiantes, padres, tutores, solicitantes y visitantes. Este Aviso explica la información que recopilamos mediante este sitio web, cómo la usamos y las opciones disponibles para las familias.",
    effective: "Fecha de vigencia: 9 de noviembre de 2026",
    contactLabel: "Preguntas o solicitudes de privacidad",
    contactBody:
      "Para preguntas, correcciones, solicitudes de acceso o para dejar de recibir comunicaciones no esenciales, contacte a Admisiones.",
    giveaway: {
      label: "Términos de la promoción",
      title: "Concurso Grand Slam Giveaway y oferta de consolación",
      notice: "Al participar, reconoces que este sorteo otorga una (1) beca completa al ganador seleccionado. Los participantes registrados que no resulten ganadores podrán recibir una invitación para calificar a una oferta de consolación exclusiva de 72 horas en programas alternativos elegibles antes de que regrese la tarifa regular de lista. Aplican términos y condiciones.",
      terms: [
        {
          heading: "Un premio principal",
          body: "El Grand Slam Giveaway otorgará un (1) solo premio principal: una beca completa para el programa de tiempo completo de la academia. El aviso específico de la campaña indicará el periodo de participación, elegibilidad, proceso de selección y cualquier condición de programa o inscripción aplicable.",
        },
        {
          heading: "Oferta de consolación",
          body: "Los participantes registrados que no resulten ganadores del premio principal podrán recibir una invitación para calificar a un beneficio de consolación, como un descuento por tiempo limitado o una beca parcial para programas semi-intensivos o alternativos elegibles. Una invitación de consolación no constituye el premio principal y está sujeta a los términos comunicados con dicha invitación.",
        },
        {
          heading: "Ventana estricta de 72 horas",
          body: "La oferta de consolación vence setenta y dos (72) horas naturales después de que se envíe la notificación oficial por correo electrónico o WhatsApp. Al vencer ese plazo, el programa aplicable regresa a su tarifa regular de lista, salvo que Universal One comunique lo contrario por escrito.",
        },
        {
          heading: "Organizador y aviso de plataforma",
          body: "La promoción es organizada por Universal One International Academy / Language Institute of the Americas. No está patrocinada, avalada, administrada ni asociada con Meta. La participación está sujeta a la legislación aplicable y al aviso específico de la campaña.",
        },
      ],
    },
    sections: [
      {
        title: "1. Información que recopilamos",
        paragraphs: [
          "Recopilamos la información que un padre, madre, tutor o visitante decide proporcionar. Según el formulario, puede incluir nombre del padre o tutor, correo electrónico, teléfono, nombre y edad del estudiante, ciudad o país, intereses académicos, preferencias de programa, información de referencia, mensajes y datos de citas o solicitudes.",
          "El proceso separado de inscripción completa, con correo verificado, recopila los documentos aplicables de identidad, escuela anterior, inscripción, vacunación y apoyo al estudiante que entrega el padre, madre o tutor. Los documentos de apoyo condicionales se solicitan solo cuando aplican. Se usan para revisión de Admisiones y administración de la inscripción, no para publicación ni publicidad. La consulta inicial no requiere subir estos documentos.",
          "Cuando una familia usa una opción de pago, Stripe procesa el pago. Universal One no almacena números completos de tarjetas ni códigos de seguridad de tarjetas en este sitio web.",
          "También recopilamos información técnica limitada de forma automática, como datos del dispositivo y navegador, páginas visitadas y datos aproximados de interacción. Las páginas públicas utilizan el Píxel de Meta para medición publicitaria y reportes de campañas. Meta puede recibir datos del navegador o cookies conforme a su propio aviso de privacidad.",
        ],
      },
      {
        title: "2. Cómo usamos la información",
        paragraphs: [
          "Usamos la información para responder consultas, procesar y dar seguimiento a solicitudes de admisión o beca, programar visitas, brindar servicios solicitados, comunicarnos con las familias, mantener nuestros registros, cumplir pedidos de mercancía, proteger el sitio web y la comunidad, y cumplir obligaciones legales u operativas.",
          "Con el consentimiento apropiado o una base legal válida, también podemos usar los datos de contacto para compartir actualizaciones escolares, programas, eventos o información de admisiones. Las familias pueden pedir dejar de recibir mensajes de mercadotecnia no esenciales en cualquier momento.",
        ],
      },
      {
        title: "3. Cómo compartimos la información",
        paragraphs: [
          "No vendemos información personal a cambio de dinero. Solo compartimos información cuando es necesario para operar nuestros servicios—por ejemplo, con proveedores de tecnología, hospedaje, correo electrónico, pagos, análisis y comunicaciones—o cuando sea necesario para proteger la seguridad, cumplir la ley o completar una solicitud realizada por una familia.",
          "No publicamos nombres de estudiantes, listas de alumnos, calificaciones individuales ni datos de desempeño individual en el sitio web público. Cualquier trabajo estudiantil o publicación de comunidad está sujeto al proceso correspondiente de consentimiento y revisión.",
        ],
      },
      {
        title: "4. Información de menores",
        paragraphs: [
          "Nuestros formularios de admisión y contacto están dirigidos a padres y tutores. Un padre, madre o tutor debe proporcionar información sobre un menor y tomar decisiones de inscripción, consentimiento o comunicación en nombre del estudiante.",
          "Si considera que un menor nos proporcionó información personal sin la participación apropiada de un padre o tutor, contáctenos para que podamos revisar y atender la solicitud.",
        ],
      },
      {
        title: "5. Cookies, análisis y publicidad",
        paragraphs: [
          "Las cookies y tecnologías similares ayudan al funcionamiento del sitio, recuerdan preferencias, permiten entender el uso del sitio y medir la actividad publicitaria. El Píxel de Meta puede ayudarnos a entender si un anuncio llevó a una visita o a una consulta completada. Puede administrar cookies mediante la configuración de su navegador y preferencias de anuncios de Meta desde su cuenta de Meta.",
          "La página de inscripción completa usa una cookie de sesión esencial, de corta duración y HttpOnly, después de verificar el correo. El sitio no carga sus píxeles publicitarios, ventana de boletín ni asistente público en esta página de documentos. Los códigos de verificación se usan para acceso y no se almacenan en mensajes generales de mercadotecnia ni en el historial de correos.",
        ],
      },
      {
        title: "6. Conservación y seguridad",
        paragraphs: [
          "Conservamos la información solo durante el tiempo razonablemente necesario para el propósito para el que fue recopilada, incluyendo administración de admisiones, comunicaciones familiares, conservación de registros, obligaciones legales y resolución de inquietudes. Usamos medidas administrativas, técnicas y organizativas razonables para proteger la información. Ningún servicio de internet puede garantizar seguridad absoluta.",
          "Los archivos recibidos por el proceso de inscripción completa se cifran antes de guardarse en almacenamiento administrado. Solo la familia verificada y los administradores o el personal de Admisiones actualmente autorizados pueden acceder a archivos legibles. La base de datos guarda metadatos, no los archivos. Una carga completa indica que el expediente está listo para revisión; no certifica la validez de cada documento ni la aprobación de admisión. Contacte a Admisiones para correcciones, retiro o solicitudes sobre conservación.",
        ],
      },
      {
        title: "7. Sus opciones y solicitudes",
        paragraphs: [
          "Puede solicitar acceso, corrección, actualización o eliminación de cierta información personal, o dejar de recibir comunicaciones de correo electrónico no esenciales. Contáctenos en la dirección indicada abajo. Es posible que necesitemos verificar una solicitud y conservar información limitada cuando la ley lo requiera o permita.",
          "Las familias ubicadas fuera de México o Estados Unidos pueden contar con derechos adicionales conforme a la legislación local. Consideraremos las solicitudes de acuerdo con los requisitos aplicables.",
        ],
      },
      {
        title: "8. Cambios a este Aviso",
        paragraphs: [
          "Podemos actualizar este Aviso a medida que cambien nuestro sitio web, programas u obligaciones legales. La fecha de vigencia al inicio de esta página indicará cuándo entró en vigor la versión más reciente.",
        ],
      },
    ],
  },
};

export default function PrivacyPolicy() {
  const { language } = useLanguage();
  const copy = policy[language];

  useEffect(() => {
    const previousTitle = document.title;
    document.title = language === "es" ? "Aviso de Privacidad | Universal One" : "Privacy Policy | Universal One";
    return () => {
      document.title = previousTitle;
    };
  }, [language]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <NavBar />
      <main>
        <section className="relative overflow-hidden bg-slate-950 px-6 pb-16 pt-28 sm:pb-20 sm:pt-32">
          <div aria-hidden="true" className="absolute -left-24 top-8 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl" />
          <div aria-hidden="true" className="absolute right-0 top-0 h-64 w-64 rounded-full bg-lime-300/10 blur-3xl" />
          <div className="relative mx-auto max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-300/10 px-4 py-2 text-xs font-black uppercase tracking-[.16em] text-teal-200">
              <ShieldCheck className="h-4 w-4" /> {copy.eyebrow}
            </div>
            <h1 className="mt-6 font-serif text-5xl font-semibold tracking-[-.045em] text-white sm:text-6xl">{copy.title}</h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-200">{copy.intro}</p>
            <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-lime-200"><Cookie className="h-4 w-4" /> {copy.effective}</p>
          </div>
        </section>

        <section className="px-6 py-12 sm:py-16">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_290px]">
            <article className="space-y-8">
              <section id="giveaway-terms" className="scroll-mt-28 overflow-hidden rounded-[24px] border border-lime-300/60 bg-slate-950 shadow-[0_18px_48px_rgba(15,23,42,.14)]">
                <div className="border-b border-lime-300/20 bg-gradient-to-r from-lime-300/20 via-teal-400/10 to-transparent p-6 sm:p-8">
                  <div className="inline-flex items-center gap-2 rounded-full border border-lime-200/40 bg-lime-300/15 px-3 py-1.5 text-xs font-black uppercase tracking-[.15em] text-lime-200">
                    <Gift className="h-3.5 w-3.5" /> {copy.giveaway.label}
                  </div>
                  <h2 className="mt-4 text-2xl font-black tracking-tight text-white sm:text-3xl">{copy.giveaway.title}</h2>
                  <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-200 sm:text-base">{copy.giveaway.notice}</p>
                </div>
                <ol className="grid divide-y divide-white/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  {copy.giveaway.terms.map((term, index) => (
                    <li key={term.heading} className="p-6 sm:p-7">
                      <p className="text-xs font-black uppercase tracking-[.15em] text-lime-200">{String(index + 1).padStart(2, "0")}</p>
                      <h3 className="mt-3 text-lg font-black text-white">{term.heading}</h3>
                      <p className="mt-3 text-sm leading-6 text-slate-300">{term.body}</p>
                    </li>
                  ))}
                </ol>
              </section>
              {copy.sections.map((section) => (
                <section key={section.title} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                  <h2 className="text-xl font-black tracking-tight text-slate-950 sm:text-2xl">{section.title}</h2>
                  <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                    {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                </section>
              ))}
            </article>

            <aside className="h-fit rounded-[24px] border border-teal-100 bg-teal-50 p-6 lg:sticky lg:top-24">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-teal-600 text-white"><Mail className="h-5 w-5" /></div>
              <h2 className="mt-5 text-lg font-black text-slate-950">{copy.contactLabel}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{copy.contactBody}</p>
              <a href={`mailto:${CONTACT_EMAIL}`} className="mt-5 inline-flex items-center gap-2 font-bold text-teal-800 underline decoration-teal-300 decoration-2 underline-offset-4 hover:text-teal-950">
                {CONTACT_EMAIL} <ChevronRight className="h-4 w-4" />
              </a>
              <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer" className="mt-7 flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800">
                Meta Privacy Center <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
