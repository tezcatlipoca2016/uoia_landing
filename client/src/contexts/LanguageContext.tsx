import { createContext, useContext, useState, useEffect } from "react";

export type Language = "en" | "es";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  switchLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  switchLanguage: () => {},
  t: (key) => key,
});

// ── Translation Dictionary ────────────────────────────────────────────────────
export const translations: Record<Language, Record<string, string>> = {
  en: {
    // NavBar
    "nav.home": "Home",
    "nav.academy": "Academy",
    "nav.athletics": "Athletics",
    "nav.media": "Media",
    "nav.apply": "Apply",
    "nav.track": "Track Application",
    "nav.blog": "Blog",
    "nav.about": "About",
    "nav.contact": "Contact",
    "nav.enroll": "Enroll Now",
    "nav.cms": "CMS",
    "nav.lang": "ES",

    // Home Hero
    "home.badge": "Welcome to the Future of Education",
    "home.hero.title1": "Universal One",
    "home.hero.title2": "International",
    "home.hero.title3": "Academy",
    "home.hero.subtitle": "Empowering the next generation of Knowledge Seekers through S.T.E.A.M. innovation, global citizenship, and creative leadership.",
    "home.hero.cta1": "Apply for Admission",
    "home.hero.cta2": "Scholarship & Admissions",
    "home.hero.badge": "Global Campus",
    "home.hero.badgeSub": "Connecting Minds",

    // Home Stats
    "home.stats.scholarships": "Scholarships",
    "home.stats.countries": "Countries",
    "home.stats.steam": "S.T.E.A.M. Focus",
    "home.stats.campuses": "Global Campuses",

    // Home Philosophy
    "home.philosophy.label": "Our Philosophy",
    "home.philosophy.title": "Where Nature Meets Technology",
    "home.philosophy.body": "At UOIA, we believe in a Solarpunk future where technology harmonizes with the natural world. Our curriculum is designed to foster:",
    "home.philosophy.item1": "Critical Thinking: Solving real-world problems.",
    "home.philosophy.item2": "Creative Expression: Art as a catalyst for innovation.",
    "home.philosophy.item3": "Global Citizenship: Understanding our interconnected world.",
    "home.philosophy.cta": "Read Our Mission",

    // Home STEAM
    "home.steam.title": "A Holistic S.T.E.A.M. Approach",
    "home.steam.subtitle": "Science, Technology, Engineering, Arts, and Mathematics integrated into every lesson.",

    // Home Journey
    "home.journey.title": "Your Child's Journey",
    "home.journey.subtitle": "Tailored educational pathways for every stage of development.",
    "home.journey.early.age": "Ages 3-6",
    "home.journey.early.title": "Early Years",
    "home.journey.early.desc": "Play-based learning that sparks curiosity and builds a strong foundation in S.T.E.A.M. concepts.",
    "home.journey.primary.age": "Ages 7-11",
    "home.journey.primary.title": "Primary",
    "home.journey.primary.desc": "Hands-on projects, robotics, and environmental science to develop critical thinking skills.",
    "home.journey.secondary.age": "Ages 12-18",
    "home.journey.secondary.title": "Secondary",
    "home.journey.secondary.desc": "Advanced curriculum preparing students for university and leadership in a global society.",
    "home.journey.learnMore": "Learn More",

    // Home Athletics
    "home.athletics.title": "International Athletic Excellence",
    "home.athletics.subtitle": "Elite training programs with professional coaches and global opportunities.",

    // Home Community
    "home.community.title": "Global Community",
    "home.community.subtitle": "Students from 50+ countries learning and growing together.",

    // Home Community Stories
    "home.testimonials.title": "See UOIA in Motion",
    "home.testimonials.subtitle": "Explore recorded community stories, campus life, and the next steps for your family.",

    // Home CTA
    "home.cta.title": "Begin Your Journey",
    "home.cta.subtitle": "Join thousands of families who have chosen Universal One International Academy for their children's future.",
    "home.cta.apply": "Apply Now",
    "home.cta.contact": "Contact Us",

    // About
    "about.hero.title": "About Universal One",
    "about.hero.subtitle": "A visionary institution redefining education for the 21st century.",
    "about.mission.title": "Our Mission",
    "about.mission.body": "Universal One International Academy exists to cultivate the next generation of global leaders, innovators, and compassionate citizens through a transformative S.T.E.A.M. education rooted in Solarpunk values.",

    // Apply
    "apply.hero.title": "Apply for Admission",
    "apply.hero.subtitle": "Begin your child's journey at Universal One International Academy.",
    "apply.form.firstName": "Student First Name",
    "apply.form.lastName": "Student Last Name",
    "apply.form.age": "Student Age",
    "apply.form.parentName": "Parent / Guardian Name",
    "apply.form.email": "Email Address",
    "apply.form.phone": "Phone Number",
    "apply.form.country": "Country",
    "apply.form.program": "Program of Interest",
    "apply.form.message": "Tell us about your child",
    "apply.form.submit": "Submit Application",
    "apply.form.submitting": "Submitting...",

    // Contact
    "contact.hero.title": "Contact Us",
    "contact.hero.subtitle": "We'd love to hear from you. Reach out to our admissions team.",
    "contact.form.name": "Your Name",
    "contact.form.email": "Email Address",
    "contact.form.message": "Message",
    "contact.form.submit": "Send Message",

    // Athletics
    "athletics.hero.title": "Athletic Excellence",
    "athletics.hero.subtitle": "Elite training programs for student-athletes with global ambitions.",

    // Blog
    "blog.title": "News & Updates",
    "blog.subtitle": "Stories, announcements, and insights from the Universal One community.",
    "blog.readMore": "Read More",
    "blog.noPosts": "No posts published yet.",

    // Footer
    "footer.rights": "All rights reserved.",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Terms of Service",

    // CMS Layout / Sidebar
    "cms.sidebar.dashboard": "Dashboard",
    "cms.sidebar.blog": "Blog Posts",
    "cms.sidebar.pages": "Page Content",
    "cms.sidebar.staff": "Staff",
    "cms.sidebar.media": "Media Library",
    "cms.sidebar.settings": "Site Settings",
    "cms.sidebar.admissions": "Admissions CRM",
    "cms.sidebar.viewSite": "View Site",
    "cms.sidebar.title": "CMS Admin",
    "cms.sidebar.loggedIn": "Logged in as",
    "cms.sidebar.defaultAdmin": "Admin",
    "cms.access.required": "CMS Access Required",
    "cms.access.requiredBody": "Sign in with your staff account to access the CMS dashboard.",
    "cms.access.signIn": "Sign in to continue",
    "cms.access.denied": "Access Denied",
    "cms.access.deniedBody": "You need admin privileges to access the CMS. Contact your administrator.",
    "cms.access.return": "Return to Site",
    "cms.access.signOut": "Sign out",

    // CMS Dashboard
    "cms.dash.title": "CMS Dashboard",
    "cms.dash.subtitle": "Manage your site content, staff, and admissions.",
    "cms.dash.totalPosts": "Total Posts",
    "cms.dash.published": "Published",
    "cms.dash.drafts": "Drafts",
    "cms.dash.staffMembers": "Staff Members",
    "cms.dash.quickActions": "Quick Actions",
    "cms.dash.newPost": "New Blog Post",
    "cms.dash.editPages": "Edit Page Content",
    "cms.dash.manageStaff": "Manage Staff",
    "cms.dash.siteSettings": "Site Settings",
    "cms.dash.viewAdmissions": "View Admissions",
    "cms.dash.recentPosts": "Recent Posts",
    "cms.dash.noPosts": "No posts yet. Create your first post!",
    "cms.dash.edit": "Edit",
    "cms.dash.view": "View",
    "cms.dash.admissionsOverview": "Admissions Overview",
    "cms.dash.totalApplications": "Total Applications",
    "cms.dash.newThisWeek": "New This Week",
    "cms.dash.openAdmissions": "Open Admissions CRM",
    "cms.dash.viewAll": "View all",
    "cms.dash.createFirstPost": "Create your first post",
    "cms.category.news": "News",
    "cms.category.announcements": "Announcements",
    "cms.category.athletics": "Athletics",
    "cms.category.academics": "Academics",
    "cms.category.events": "Events",
    "cms.category.alumni": "Alumni",
    "cms.category.solarpunk": "Solarpunk",
    "cms.category.polyglot": "Polyglot",
    "cms.category.steam": "S.T.E.A.M.",

    // CMS Blog List
    "cms.blog.title": "Blog Posts",
    "cms.blog.subtitle": "Create and manage news, announcements, and articles.",
    "cms.blog.newPost": "New Post",
    "cms.blog.search": "Search posts...",
    "cms.blog.filter.all": "All",
    "cms.blog.filter.published": "Published",
    "cms.blog.filter.draft": "Drafts",
    "cms.blog.filter.archived": "Archived",
    "cms.blog.noPosts": "No posts found.",
    "cms.blog.createFirst": "Create your first post",
    "cms.blog.edit": "Edit",
    "cms.blog.delete": "Delete",
    "cms.blog.confirmDelete": "Delete this post?",
    "cms.blog.by": "by",
    "cms.blog.status": "Status",
    "cms.blog.searchAgain": "Try a different search term.",
    "cms.blog.getStarted": "Create your first blog post to get started.",
    "cms.blog.createPost": "Create Post",
    "cms.blog.unknownAuthor": "Unknown",
    "cms.blog.publishedOn": "Published",
    "cms.blog.publish": "Publish",
    "cms.blog.unpublish": "Unpublish",
    "cms.blog.deleteDescription": "This action cannot be undone. The post will be permanently removed.",
    "cms.blog.cancel": "Cancel",
    "cms.blog.deleted": "Post deleted",
    "cms.blog.publishedToast": "Post published!",
    "cms.blog.unpublishedToast": "Post unpublished",

    // CMS Blog Editor
    "cms.editor.newPost": "New Post",
    "cms.editor.editPost": "Edit Post",
    "cms.editor.backToPosts": "Back to Posts",
    "cms.editor.titlePlaceholder": "Post title...",
    "cms.editor.excerptLabel": "Excerpt (optional)",
    "cms.editor.excerptPlaceholder": "Brief summary shown in post listings...",
    "cms.editor.contentPlaceholder": "Start writing your post content here...",
    "cms.editor.pasteTip": "Tip: Paste a screenshot or drag & drop an image to upload it.",
    "cms.editor.publishSettings": "Publish Settings",
    "cms.editor.status": "Status",
    "cms.editor.draft": "Draft",
    "cms.editor.published": "Published",
    "cms.editor.archived": "Archived",
    "cms.editor.saveDraft": "Save Draft",
    "cms.editor.publishNow": "Publish Now",
    "cms.editor.updatePublished": "Update Published",
    "cms.editor.category": "Category",
    "cms.editor.tags": "Tags (comma-separated)",
    "cms.editor.coverImage": "Cover Image",
    "cms.editor.uploadCover": "Upload Cover Image",
    "cms.editor.orPasteUrl": "Or paste image URL",
    "cms.editor.postInfo": "Post Info",
    "cms.editor.author": "Author",
    "cms.editor.created": "Created",
    "cms.editor.updated": "Updated",
    "cms.editor.slug": "Slug",
    "cms.editor.uploading": "Uploading...",
    "cms.editor.update": "Update",

    // CMS Page Content
    "cms.pages.title": "Page Content",
    "cms.pages.subtitle": "Edit text blocks for each page of your site.",
    "cms.pages.selectPage": "Select a page",
    "cms.pages.addBlock": "Add Content Block",
    "cms.pages.save": "Save Changes",
    "cms.pages.saving": "Saving...",
    "cms.pages.noBlocks": "No content blocks for this page yet.",
    "cms.pages.blockKey": "Block Key",
    "cms.pages.blockContent": "Content",
    "cms.pages.delete": "Delete",

    // CMS Staff
    "cms.staff.title": "Staff Management",
    "cms.staff.addMember": "Add Staff Member",
    "cms.staff.name": "Name",
    "cms.staff.email": "Email",
    "cms.staff.role": "Role",
    "cms.staff.department": "Department",
    "cms.staff.status": "Status",
    "cms.staff.actions": "Actions",
    "cms.staff.active": "Active",
    "cms.staff.inactive": "Inactive",
    "cms.staff.edit": "Edit",
    "cms.staff.deactivate": "Deactivate",
    "cms.staff.activate": "Activate",
    "cms.staff.delete": "Delete",
    "cms.staff.noStaff": "No staff members yet.",
    "cms.staff.save": "Save",
    "cms.staff.cancel": "Cancel",
    "cms.staff.namePlaceholder": "Full name",
    "cms.staff.emailPlaceholder": "email@school.com",
    "cms.staff.deptPlaceholder": "e.g. Administration",
    "cms.staff.bioPlaceholder": "Short bio...",

    // CMS Site Settings
    "cms.settings.title": "Site Settings",
    "cms.settings.save": "Save Settings",
    "cms.settings.saving": "Saving...",
    "cms.settings.contact": "Contact Information",
    "cms.settings.social": "Social Media Links",
    "cms.settings.pricing": "Tuition Pricing",
    "cms.settings.phone": "Phone",
    "cms.settings.email": "Email",
    "cms.settings.address": "Address",

    // CRM (Admissions Dashboard)
    "crm.title": "Admissions CRM",
    "crm.subtitle": "Manage and respond to student applications.",
    "crm.search": "Search by name, email, or Lead ID...",
    "crm.filter.all": "All Statuses",
    "crm.filter.new": "New",
    "crm.filter.reviewing": "Reviewing",
    "crm.filter.accepted": "Accepted",
    "crm.filter.rejected": "Rejected",
    "crm.filter.waitlisted": "Waitlisted",
    "crm.filter.enrolled": "Enrolled",
    "crm.totalLeads": "Total Leads",
    "crm.newToday": "New Today",
    "crm.accepted": "Accepted",
    "crm.enrolled": "Enrolled",
    "crm.noLeads": "No leads found.",
    "crm.leadId": "Lead ID",
    "crm.student": "Student",
    "crm.program": "Program",
    "crm.status": "Status",
    "crm.date": "Date",
    "crm.actions": "Actions",
    "crm.view": "View",
    "crm.updateStatus": "Update Status",
    "crm.addNote": "Add Note",
    "crm.note": "Note",
    "crm.notePlaceholder": "Add a note about this applicant...",
    "crm.saveNote": "Save Note",
    "crm.activityLog": "Activity Log",
    "crm.scholarship": "Scholarship",
    "crm.assignScholarship": "Assign Scholarship",
    "crm.generateLetter": "Generate Letter",
    "crm.notifyFamily": "Notify Family",
    "crm.scholarshipEngine": "Scholarship Engine",
    "crm.programPricing": "Program Pricing",
    "crm.scholarshipTypes": "Scholarship Types",
    "crm.status.prospective": "Prospective",
    "crm.status.under_review": "Under Review",
    "crm.status.interview_scheduled": "Interview Scheduled",
    "crm.status.scholarship_review": "Scholarship Review",
    "crm.status.accepted": "Accepted",
    "crm.status.enrolled": "Enrolled",
    "crm.status.declined": "Declined",
    "crm.status.withdrawn": "Withdrawn",
  },

  es: {
    // NavBar
    "nav.home": "Inicio",
    "nav.academy": "Academia",
    "nav.athletics": "Atletismo",
    "nav.media": "Medios",
    "nav.apply": "Aplicar",
    "nav.track": "Seguimiento",
    "nav.blog": "Blog",
    "nav.about": "Nosotros",
    "nav.contact": "Contacto",
    "nav.enroll": "Inscríbete",
    "nav.cms": "CMS",
    "nav.lang": "EN",

    // Home Hero
    "home.badge": "Bienvenido al Futuro de la Educación",
    "home.hero.title1": "Universal One",
    "home.hero.title2": "Academia",
    "home.hero.title3": "Internacional",
    "home.hero.subtitle": "Empoderando a la próxima generación de Buscadores del Conocimiento a través de la innovación S.T.E.A.M., la ciudadanía global y el liderazgo creativo.",
    "home.hero.cta1": "Solicitar Admisión",
    "home.hero.cta2": "Becas y Admisiones",
    "home.hero.badge": "Campus Global",
    "home.hero.badgeSub": "Conectando Mentes",

    // Home Stats
    "home.stats.scholarships": "Becas",
    "home.stats.countries": "Países",
    "home.stats.steam": "Enfoque S.T.E.A.M.",
    "home.stats.campuses": "Campus Globales",

    // Home Philosophy
    "home.philosophy.label": "Nuestra Filosofía",
    "home.philosophy.title": "Donde la Naturaleza se Encuentra con la Tecnología",
    "home.philosophy.body": "En UOIA, creemos en un futuro Solarpunk donde la tecnología se armoniza con el mundo natural. Nuestro currículo está diseñado para fomentar:",
    "home.philosophy.item1": "Pensamiento Crítico: Resolviendo problemas del mundo real.",
    "home.philosophy.item2": "Expresión Creativa: El arte como catalizador de la innovación.",
    "home.philosophy.item3": "Ciudadanía Global: Comprendiendo nuestro mundo interconectado.",
    "home.philosophy.cta": "Leer Nuestra Misión",

    // Home STEAM
    "home.steam.title": "Un Enfoque Holístico S.T.E.A.M.",
    "home.steam.subtitle": "Ciencia, Tecnología, Ingeniería, Artes y Matemáticas integradas en cada lección.",

    // Home Journey
    "home.journey.title": "El Camino de Tu Hijo",
    "home.journey.subtitle": "Rutas educativas personalizadas para cada etapa del desarrollo.",
    "home.journey.early.age": "Edades 3-6",
    "home.journey.early.title": "Primera Infancia",
    "home.journey.early.desc": "Aprendizaje basado en el juego que despierta la curiosidad y construye una base sólida en conceptos S.T.E.A.M.",
    "home.journey.primary.age": "Edades 7-11",
    "home.journey.primary.title": "Primaria",
    "home.journey.primary.desc": "Proyectos prácticos, robótica y ciencias ambientales para desarrollar habilidades de pensamiento crítico.",
    "home.journey.secondary.age": "Edades 12-18",
    "home.journey.secondary.title": "Secundaria",
    "home.journey.secondary.desc": "Currículo avanzado que prepara a los estudiantes para la universidad y el liderazgo en una sociedad global.",
    "home.journey.learnMore": "Saber Más",

    // Home Athletics
    "home.athletics.title": "Excelencia Atlética Internacional",
    "home.athletics.subtitle": "Programas de entrenamiento de élite con entrenadores profesionales y oportunidades globales.",

    // Home Community
    "home.community.title": "Comunidad Global",
    "home.community.subtitle": "Estudiantes de más de 50 países aprendiendo y creciendo juntos.",

    // Home Community Stories
    "home.testimonials.title": "Descubre UOIA en acción",
    "home.testimonials.subtitle": "Explora historias grabadas de la comunidad, la vida en el campus y los próximos pasos para tu familia.",

    // Home CTA
    "home.cta.title": "Comienza Tu Camino",
    "home.cta.subtitle": "Únete a miles de familias que han elegido la Academia Internacional Universal One para el futuro de sus hijos.",
    "home.cta.apply": "Aplicar Ahora",
    "home.cta.contact": "Contáctanos",

    // About
    "about.hero.title": "Sobre Universal One",
    "about.hero.subtitle": "Una institución visionaria que redefine la educación para el siglo XXI.",
    "about.mission.title": "Nuestra Misión",
    "about.mission.body": "La Academia Internacional Universal One existe para cultivar la próxima generación de líderes globales, innovadores y ciudadanos compasivos a través de una educación S.T.E.A.M. transformadora arraigada en valores Solarpunk.",

    // Apply
    "apply.hero.title": "Solicitar Admisión",
    "apply.hero.subtitle": "Comienza el camino de tu hijo en la Academia Internacional Universal One.",
    "apply.form.firstName": "Nombre del Estudiante",
    "apply.form.lastName": "Apellido del Estudiante",
    "apply.form.age": "Edad del Estudiante",
    "apply.form.parentName": "Nombre del Padre / Tutor",
    "apply.form.email": "Correo Electrónico",
    "apply.form.phone": "Número de Teléfono",
    "apply.form.country": "País",
    "apply.form.program": "Programa de Interés",
    "apply.form.message": "Cuéntanos sobre tu hijo",
    "apply.form.submit": "Enviar Solicitud",
    "apply.form.submitting": "Enviando...",

    // Contact
    "contact.hero.title": "Contáctanos",
    "contact.hero.subtitle": "Nos encantaría saber de ti. Comunícate con nuestro equipo de admisiones.",
    "contact.form.name": "Tu Nombre",
    "contact.form.email": "Correo Electrónico",
    "contact.form.message": "Mensaje",
    "contact.form.submit": "Enviar Mensaje",

    // Athletics
    "athletics.hero.title": "Excelencia Atlética",
    "athletics.hero.subtitle": "Programas de entrenamiento de élite para estudiantes-atletas con ambiciones globales.",

    // Blog
    "blog.title": "Noticias y Actualizaciones",
    "blog.subtitle": "Historias, anuncios e ideas de la comunidad Universal One.",
    "blog.readMore": "Leer Más",
    "blog.noPosts": "Aún no hay publicaciones.",

    // Footer
    "footer.rights": "Todos los derechos reservados.",
    "footer.privacy": "Política de Privacidad",
    "footer.terms": "Términos de Servicio",

    // CMS Layout / Sidebar
    "cms.sidebar.dashboard": "Panel",
    "cms.sidebar.blog": "Entradas del Blog",
    "cms.sidebar.pages": "Contenido de Páginas",
    "cms.sidebar.staff": "Personal",
    "cms.sidebar.media": "Biblioteca multimedia",
    "cms.sidebar.settings": "Configuración",
    "cms.sidebar.admissions": "CRM de Admisiones",
    "cms.sidebar.viewSite": "Ver Sitio",
    "cms.sidebar.title": "Admin CMS",
    "cms.sidebar.loggedIn": "Conectado como",
    "cms.sidebar.defaultAdmin": "Administrador",
    "cms.access.required": "Se requiere acceso al CMS",
    "cms.access.requiredBody": "Inicia sesión con tu cuenta de personal para acceder al panel del CMS.",
    "cms.access.signIn": "Iniciar sesión para continuar",
    "cms.access.denied": "Acceso denegado",
    "cms.access.deniedBody": "Necesitas privilegios de administrador para acceder al CMS. Contacta a tu administrador.",
    "cms.access.return": "Volver al sitio",
    "cms.access.signOut": "Cerrar sesión",

    // CMS Dashboard
    "cms.dash.title": "Panel CMS",
    "cms.dash.subtitle": "Gestiona el contenido del sitio, el personal y las admisiones.",
    "cms.dash.totalPosts": "Total de Entradas",
    "cms.dash.published": "Publicadas",
    "cms.dash.drafts": "Borradores",
    "cms.dash.staffMembers": "Miembros del Personal",
    "cms.dash.quickActions": "Acciones Rápidas",
    "cms.dash.newPost": "Nueva Entrada",
    "cms.dash.editPages": "Editar Páginas",
    "cms.dash.manageStaff": "Gestionar Personal",
    "cms.dash.siteSettings": "Configuración",
    "cms.dash.viewAdmissions": "Ver Admisiones",
    "cms.dash.recentPosts": "Entradas Recientes",
    "cms.dash.noPosts": "Sin entradas aún. ¡Crea tu primera entrada!",
    "cms.dash.edit": "Editar",
    "cms.dash.view": "Ver",
    "cms.dash.admissionsOverview": "Resumen de Admisiones",
    "cms.dash.totalApplications": "Total de Solicitudes",
    "cms.dash.newThisWeek": "Nuevas Esta Semana",
    "cms.dash.openAdmissions": "Abrir CRM de Admisiones",
    "cms.dash.viewAll": "Ver todas",
    "cms.dash.createFirstPost": "Crea tu primera entrada",
    "cms.category.news": "Noticias",
    "cms.category.announcements": "Anuncios",
    "cms.category.athletics": "Deportes",
    "cms.category.academics": "Académico",
    "cms.category.events": "Eventos",
    "cms.category.alumni": "Egresados",
    "cms.category.solarpunk": "Solarpunk",
    "cms.category.polyglot": "Políglota",
    "cms.category.steam": "S.T.E.A.M.",

    // CMS Blog List
    "cms.blog.title": "Entradas del Blog",
    "cms.blog.subtitle": "Crea y administra noticias, anuncios y artículos.",
    "cms.blog.newPost": "Nueva Entrada",
    "cms.blog.search": "Buscar entradas...",
    "cms.blog.filter.all": "Todas",
    "cms.blog.filter.published": "Publicadas",
    "cms.blog.filter.draft": "Borradores",
    "cms.blog.filter.archived": "Archivadas",
    "cms.blog.noPosts": "No se encontraron entradas.",
    "cms.blog.createFirst": "Crear primera entrada",
    "cms.blog.edit": "Editar",
    "cms.blog.delete": "Eliminar",
    "cms.blog.confirmDelete": "¿Eliminar esta entrada?",
    "cms.blog.by": "por",
    "cms.blog.status": "Estado",
    "cms.blog.searchAgain": "Prueba con otro término de búsqueda.",
    "cms.blog.getStarted": "Crea tu primera entrada de blog para comenzar.",
    "cms.blog.createPost": "Crear Entrada",
    "cms.blog.unknownAuthor": "Desconocido",
    "cms.blog.publishedOn": "Publicado",
    "cms.blog.publish": "Publicar",
    "cms.blog.unpublish": "Retirar publicación",
    "cms.blog.deleteDescription": "Esta acción no se puede deshacer. La entrada se eliminará permanentemente.",
    "cms.blog.cancel": "Cancelar",
    "cms.blog.deleted": "Entrada eliminada",
    "cms.blog.publishedToast": "¡Entrada publicada!",
    "cms.blog.unpublishedToast": "Publicación retirada",

    // CMS Blog Editor
    "cms.editor.newPost": "Nueva Entrada",
    "cms.editor.editPost": "Editar Entrada",
    "cms.editor.backToPosts": "Volver a Entradas",
    "cms.editor.titlePlaceholder": "Título de la entrada...",
    "cms.editor.excerptLabel": "Extracto (opcional)",
    "cms.editor.excerptPlaceholder": "Breve resumen que se muestra en el listado...",
    "cms.editor.contentPlaceholder": "Empieza a escribir el contenido aquí...",
    "cms.editor.pasteTip": "Consejo: Pega una captura de pantalla o arrastra una imagen para subirla.",
    "cms.editor.publishSettings": "Configuración de Publicación",
    "cms.editor.status": "Estado",
    "cms.editor.draft": "Borrador",
    "cms.editor.published": "Publicado",
    "cms.editor.archived": "Archivado",
    "cms.editor.saveDraft": "Guardar Borrador",
    "cms.editor.publishNow": "Publicar Ahora",
    "cms.editor.updatePublished": "Actualizar Publicación",
    "cms.editor.category": "Categoría",
    "cms.editor.tags": "Etiquetas (separadas por comas)",
    "cms.editor.coverImage": "Imagen de Portada",
    "cms.editor.uploadCover": "Subir Imagen de Portada",
    "cms.editor.orPasteUrl": "O pegar URL de imagen",
    "cms.editor.postInfo": "Info de la Entrada",
    "cms.editor.author": "Autor",
    "cms.editor.created": "Creado",
    "cms.editor.updated": "Actualizado",
    "cms.editor.slug": "Slug",
    "cms.editor.uploading": "Subiendo...",
    "cms.editor.update": "Actualizar",

    // CMS Page Content
    "cms.pages.title": "Contenido de Páginas",
    "cms.pages.subtitle": "Edita los bloques de texto de cada página del sitio.",
    "cms.pages.selectPage": "Selecciona una página",
    "cms.pages.addBlock": "Agregar Bloque",
    "cms.pages.save": "Guardar Cambios",
    "cms.pages.saving": "Guardando...",
    "cms.pages.noBlocks": "Sin bloques de contenido para esta página.",
    "cms.pages.blockKey": "Clave del Bloque",
    "cms.pages.blockContent": "Contenido",
    "cms.pages.delete": "Eliminar",

    // CMS Staff
    "cms.staff.title": "Gestión de Personal",
    "cms.staff.addMember": "Agregar Miembro",
    "cms.staff.name": "Nombre",
    "cms.staff.email": "Correo",
    "cms.staff.role": "Rol",
    "cms.staff.department": "Departamento",
    "cms.staff.status": "Estado",
    "cms.staff.actions": "Acciones",
    "cms.staff.active": "Activo",
    "cms.staff.inactive": "Inactivo",
    "cms.staff.edit": "Editar",
    "cms.staff.deactivate": "Desactivar",
    "cms.staff.activate": "Activar",
    "cms.staff.delete": "Eliminar",
    "cms.staff.noStaff": "Sin miembros del personal aún.",
    "cms.staff.save": "Guardar",
    "cms.staff.cancel": "Cancelar",
    "cms.staff.namePlaceholder": "Nombre completo",
    "cms.staff.emailPlaceholder": "correo@escuela.com",
    "cms.staff.deptPlaceholder": "ej. Administración",
    "cms.staff.bioPlaceholder": "Breve biografía...",

    // CMS Site Settings
    "cms.settings.title": "Configuración del Sitio",
    "cms.settings.save": "Guardar Configuración",
    "cms.settings.saving": "Guardando...",
    "cms.settings.contact": "Información de Contacto",
    "cms.settings.social": "Redes Sociales",
    "cms.settings.pricing": "Precios de Matrícula",
    "cms.settings.phone": "Teléfono",
    "cms.settings.email": "Correo",
    "cms.settings.address": "Dirección",

    // CRM (Admissions Dashboard)
    "crm.title": "CRM de Admisiones",
    "crm.subtitle": "Gestiona y responde a las solicitudes de los estudiantes.",
    "crm.search": "Buscar por nombre, correo o ID...",
    "crm.filter.all": "Todos los Estados",
    "crm.filter.new": "Nuevo",
    "crm.filter.reviewing": "En Revisión",
    "crm.filter.accepted": "Aceptado",
    "crm.filter.rejected": "Rechazado",
    "crm.filter.waitlisted": "En Lista de Espera",
    "crm.filter.enrolled": "Inscrito",
    "crm.totalLeads": "Total de Solicitudes",
    "crm.newToday": "Nuevas Hoy",
    "crm.accepted": "Aceptadas",
    "crm.enrolled": "Inscritos",
    "crm.noLeads": "No se encontraron solicitudes.",
    "crm.leadId": "ID de Solicitud",
    "crm.student": "Estudiante",
    "crm.program": "Programa",
    "crm.status": "Estado",
    "crm.date": "Fecha",
    "crm.actions": "Acciones",
    "crm.view": "Ver",
    "crm.updateStatus": "Actualizar Estado",
    "crm.addNote": "Agregar Nota",
    "crm.note": "Nota",
    "crm.notePlaceholder": "Agregar una nota sobre este solicitante...",
    "crm.saveNote": "Guardar Nota",
    "crm.activityLog": "Registro de Actividad",
    "crm.scholarship": "Beca",
    "crm.assignScholarship": "Asignar Beca",
    "crm.generateLetter": "Generar Carta",
    "crm.notifyFamily": "Notificar Familia",
    "crm.scholarshipEngine": "Motor de Becas",
    "crm.programPricing": "Precios de Programas",
    "crm.scholarshipTypes": "Tipos de Becas",
    "crm.status.prospective": "Solicitud recibida",
    "crm.status.under_review": "En revisión",
    "crm.status.interview_scheduled": "Entrevista programada",
    "crm.status.scholarship_review": "Revisión de beca",
    "crm.status.accepted": "Aceptada",
    "crm.status.enrolled": "Inscrita",
    "crm.status.declined": "No aceptada",
    "crm.status.withdrawn": "Retirada",
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem("uoia_language");
    if (stored === "es" || stored === "en") return stored;
    return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("uoia_language", lang);
    document.documentElement.lang = lang;
    document.documentElement.dataset.language = lang;
  };

  const switchLanguage = (lang: Language) => {
    if (lang === language) return;
    localStorage.setItem("uoia_language", lang);
    document.cookie = `googtrans=/en/${lang}; path=/; SameSite=Lax`;
    document.documentElement.lang = lang;
    document.documentElement.dataset.language = lang;
    document.body.classList.add("uoia-language-switching");
    window.setTimeout(() => window.location.reload(), 220);
  };

  const t = (key: string): string => {
    return translations[language][key] ?? translations["en"][key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, switchLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
