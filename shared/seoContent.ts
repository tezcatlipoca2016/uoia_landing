import type { PageKey } from "./routePolicy";

export type SeoLink = { href: string; label: string };
export type SeoParagraph = string | Array<string | SeoLink>;
export type SeoSection = {
  heading: string;
  body: SeoParagraph[];
  bullets?: string[];
  links?: SeoLink[];
  image?: SeoImage;
};
export type SeoFaq = { question: string; answer: string; href?: string; linkLabel?: string };
export type SeoImage = { src: string; alt: string; width: number; height: number };
export type SeoPage = {
  title: string;
  description: string;
  keywords: string[];
  intro: string;
  sections: SeoSection[];
  faq?: SeoFaq[];
  image?: SeoImage;
  schemaType?: "AboutPage" | "CollectionPage" | "WebPage";
};

export const DEFAULT_SOCIAL_IMAGE = "/og-universal-one.jpg";

const pages: Partial<Record<PageKey, { en: SeoPage; es: SeoPage }>> = {
  Home: {
    en: {
      title: "Universal One International Academy",
      description: "A bilingual international academy in Conkal, Mérida, with AI-supported academics, STEAM, languages, athletics and flexible online learning.",
      keywords: ["international academy Mérida", "private school Yucatán", "STEAM school Mexico", "bilingual academy", "Universal One International Academy"],
      intro: "Universal One International Academy is a micro-academy in Conkal, near Mérida, Yucatán, with a Denver, Colorado pathway and flexible online learning. A focused two-hour academic core, daily languages, hands-on STEAM, creativity and movement shape the school day around each child.",
      sections: [
        {
          heading: "A focused academic core, then room to create",
          body: [
            "The morning begins with five 20-minute learning sessions in mathematics, reading, typing, writing and languages. Adaptive practice and teacher review help students concentrate on the next step that matters for them.",
            "Afternoons make room for STEAM workshops, projects, arts, music, athletics and community learning. The model is designed to replace a single classroom pace with a pathway shaped by a student's progress, interests and needs.",
          ],
          links: [{ href: "/ai-academy", label: "Explore the AI Academy" }],
        },
        {
          heading: "Pathways for ages 5–18",
          body: [
            [
              "Families can explore the AI Academy, LIOTA language learning, athletics and leadership, arts and music, skateboard classes with NIIK Skate, and ",
              { href: "https://liotacamps.com/en", label: "Winter Camp for Kids in Conkal, near Mérida" },
              ". Homeschool families can also compare software licenses for Typebridge, StarNet Quest and Amoxcalli.",
            ],
            "Each pathway is different. Admissions can confirm current ages, schedules, eligibility, availability and fees before a family makes a commitment.",
          ],
          bullets: [
            "AI-supported academic core with STEAM electives",
            "English, Spanish, Portuguese and French through LIOTA",
            "Athletics, skateboarding, music, robotics and visual arts",
            "Homeschool curriculum licenses separate from school enrollment",
          ],
          links: [
            { href: "/steam-curriculum", label: "STEAM curriculum" },
            { href: "/polyglot", label: "LIOTA Polyglot Program" },
            { href: "/learning-software", label: "Homeschool licenses" },
          ],
        },
        {
          heading: "Mérida, Denver and online learning",
          body: [
            "The main campus is at Calle 18 101, 97345 Conkal, Yucatán, about 13 km from Mérida. Denver, Colorado is a separate pathway: families should ask Admissions about current options, requirements and availability rather than assuming a campus program is open.",
            "For families who cannot relocate, UOIA also discusses flexible online learning. The right starting point depends on the student's age, goals and the level of family involvement the program requires.",
          ],
          links: [
            { href: "/schedule-visit", label: "Request a Mérida visit" },
            { href: "/contact", label: "Ask about Denver or online options" },
          ],
        },
        {
          heading: "Admissions without pressure",
          body: [
            "Start by exploring programs and campuses. A visit or conversation is optional; families can also begin an application directly. Admissions reviews each application and explains the requirements and verified enrollment steps.",
            "A visit request is not a confirmed appointment, and an inquiry does not create an enrollment commitment. The academy confirms availability and next steps directly with each family.",
          ],
          links: [{ href: "/apply", label: "Explore admissions" }],
        },
      ],
      faq: [
        { question: "Do we need to visit before applying?", answer: "No. A visit or consultation is optional. You can explore the options and start your application directly.", href: "/apply", linkLabel: "Explore admissions" },
        { question: "Where can I explore tuition and scholarships?", answer: "Explore campus and program options in Admissions. Amounts appear only when you choose to view them; confirm requirements and applicable fees with the academy.", href: "/apply#tuition", linkLabel: "View tuition and fee options" },
        { question: "How do I check my application?", answer: "The application portal tracks admissions. It is separate from the course dashboard for enrolled students.", href: "/portal", linkLabel: "Check application status" },
        { question: "Already part of the community?", answer: "In Student Hub, you can find courses, resources, student voting, and school-code access to Typebridge, StarNet Quest, and Amoxcalli.", href: "/student-dashboard", linkLabel: "Go to Student Hub" },
      ],
      image: { src: "/manus-storage/uoia_playground_nature_b2a3c2ae.webp", alt: "Students at play on the Conkal campus of Universal One International Academy", width: 2048, height: 1536 },
      schemaType: "WebPage",
    },
    es: {
      title: "Universal One International Academy",
      description: "Academia internacional bilingüe en Conkal, Mérida: núcleo académico con apoyo de IA, STEAM, idiomas, atletismo y aprendizaje flexible en línea.",
      keywords: ["academia internacional Mérida", "escuela privada Yucatán", "educación STEAM México", "academia bilingüe", "Universal One International Academy"],
      intro: "Universal One International Academy es una microacademia en Conkal, cerca de Mérida, Yucatán, con una ruta en Denver, Colorado, y aprendizaje flexible en línea. Un núcleo académico enfocado de dos horas, idiomas diarios, STEAM práctico, creatividad y movimiento organizan la jornada alrededor de cada estudiante.",
      sections: [
        {
          heading: "Un núcleo académico enfocado y espacio para crear",
          body: [
            "La mañana comienza con cinco sesiones de 20 minutos en matemáticas, lectura, mecanografía, escritura e idiomas. La práctica adaptativa y la revisión docente ayudan a concentrarse en el siguiente paso que importa para cada estudiante.",
            "Las tardes abren espacio para talleres STEAM, proyectos, artes, música, atletismo y aprendizaje comunitario. El modelo busca reemplazar el ritmo único del salón por una ruta basada en el progreso, los intereses y las necesidades del estudiante.",
          ],
          links: [{ href: "/ai-academy", label: "Conoce la Academia de IA" }],
        },
        {
          heading: "Rutas para edades de 5 a 18 años",
          body: [
            [
              "Las familias pueden explorar la Academia de IA, el aprendizaje de idiomas con LIOTA, atletismo y liderazgo, artes y música, clases de skateboard con NIIK Skate y ",
              { href: "https://liotacamps.com/", label: "Campamento de Invierno en Conkal, cerca de Mérida" },
              ". Las familias homeschool también pueden comparar licencias para Typebridge, StarNet Quest y Amoxcalli.",
            ],
            "Cada ruta es distinta. Admisiones confirma edades, horarios, elegibilidad, disponibilidad y cuotas vigentes antes de que una familia tome una decisión.",
          ],
          bullets: [
            "Núcleo académico con apoyo de IA y optativas STEAM",
            "Inglés, español, portugués y francés con LIOTA",
            "Atletismo, skate, música, robótica y artes visuales",
            "Licencias de currículo homeschool separadas de la inscripción escolar",
          ],
          links: [
            { href: "/steam-curriculum", label: "Plan de estudios STEAM" },
            { href: "/polyglot", label: "Programa Políglota LIOTA" },
            { href: "/learning-software", label: "Licencias homeschool" },
          ],
        },
        {
          heading: "Mérida, Denver y aprendizaje en línea",
          body: [
            "El campus principal está en Calle 18 101, 97345 Conkal, Yucatán, a unos 13 km de Mérida. Denver, Colorado es una ruta distinta: las familias deben preguntar a Admisiones por las opciones, los requisitos y la disponibilidad actuales.",
            "Para familias que no pueden mudarse, UOIA también conversa sobre aprendizaje flexible en línea. El punto de partida depende de la edad, los objetivos del estudiante y la participación familiar que requiera el programa.",
          ],
          links: [
            { href: "/schedule-visit", label: "Solicita una visita a Mérida" },
            { href: "/contact", label: "Pregunta por Denver o en línea" },
          ],
        },
        {
          heading: "Admisiones sin presión",
          body: [
            "Empieza por explorar los programas y campus. Una visita o conversación es opcional; las familias también pueden iniciar una solicitud directamente. Admisiones revisa cada solicitud y explica los requisitos y los pasos de inscripción verificada.",
            "Una solicitud de visita no es una cita confirmada y una consulta no crea un compromiso de inscripción. La academia confirma la disponibilidad y los siguientes pasos directamente con cada familia.",
          ],
          links: [{ href: "/apply", label: "Conoce Admisiones" }],
        },
      ],
      faq: [
        { question: "¿Necesito visitar el campus antes de solicitar admisión?", answer: "No. La visita o consulta es opcional. Puedes explorar las opciones e iniciar tu solicitud directamente.", href: "/apply", linkLabel: "Conoce Admisiones" },
        { question: "¿Dónde puedo consultar colegiaturas y becas?", answer: "Consulta las opciones por campus y programa en Admisiones. Los importes se muestran solo cuando eliges verlos; confirma los requisitos y las cuotas aplicables con la academia.", href: "/apply#tuition", linkLabel: "Ver opciones de colegiatura" },
        { question: "¿Cómo consulto el estado de mi solicitud?", answer: "El portal de solicitudes da seguimiento a Admisiones. Es distinto del panel de cursos para estudiantes inscritos.", href: "/portal", linkLabel: "Consultar mi solicitud" },
        { question: "¿Ya somos parte de la comunidad?", answer: "En el Centro del estudiante encontrarás cursos, recursos, votación estudiantil y acceso con código escolar a Typebridge, StarNet Quest y Amoxcalli.", href: "/student-dashboard", linkLabel: "Ir al Centro del estudiante" },
      ],
      image: { src: "/manus-storage/uoia_playground_nature_b2a3c2ae.webp", alt: "Estudiantes jugando en el campus de Conkal de Universal One International Academy", width: 2048, height: 1536 },
      schemaType: "WebPage",
    },
  },

  About: {
    en: {
      title: "About Our International Academy | UOIA",
      description: "Meet Universal One International Academy: a mission-led learning community in Conkal, Mérida, with STEAM, languages, athletics and a Denver pathway.",
      keywords: ["about Universal One", "international school Mérida", "STEAM education team", "Denver international academy"],
      intro: "Universal One International Academy was founded on a simple but radical belief: every child deserves a world-class education that nurtures their intellect, body, creativity and global citizenship. The academy brings STEAM, multilingual learning, athletics and environmental stewardship into one community.",
      sections: [
        {
          heading: "Where nature meets technology",
          body: [
            "UOIA imagines a Solarpunk future in which advanced technology works in harmony with the natural world. Education is meant to prepare young people to build that future with wisdom, creativity and compassion.",
            "That vision shapes the campus experience: students learn in a community that values inquiry, practical projects, the outdoors and responsible use of technology. The approach is aspirational and educational; it does not promise a particular outcome for every learner.",
          ],
          image: { src: "/manus-storage/uoia_mural_art_7cebb486.jpg", alt: "UOIA students painting a colorful community mural at the Conkal campus", width: 1599, height: 899 },
        },
        {
          heading: "Learning beyond a single subject",
          body: [
            "The academic model connects science, technology, engineering, arts and mathematics rather than treating them as isolated lessons. Multilingual education, competitive athletics and environmental stewardship are part of the wider learning experience.",
            "Students also encounter music, robotics, chess, visual arts, capoeira and other electives. The aim is to help them ask better questions, collaborate and apply what they learn to real projects.",
          ],
          links: [
            { href: "/steam-curriculum", label: "Read about the STEAM curriculum" },
            { href: "/athletics", label: "Explore athletics and leadership" },
          ],
        },
        {
          heading: "A team and two campuses",
          body: [
            "The Conkal campus is the academy's main learning community in Yucatán, near Mérida. Denver, Colorado is a separate pathway with its own options and requirements; families should confirm current availability with Admissions.",
            "The team includes educators and administrators across academic learning, languages, music, botany, physical education, robotics, international programs and student support. Roles and availability can change, so current program details should be confirmed directly.",
          ],
          links: [{ href: "/contact", label: "Contact the academy" }],
        },
        {
          heading: "Visit, ask questions or apply",
          body: [
            "Families can request a visit to the Mérida campus, ask about Denver or online options, or begin an application. A visit is optional, and a request is not a confirmed appointment.",
          ],
          links: [
            { href: "/schedule-visit", label: "Request a campus visit" },
            { href: "/apply", label: "Start an application" },
          ],
        },
      ],
      image: { src: "/manus-storage/uoia_mural_art_7cebb486.jpg", alt: "Students creating a mural together at Universal One International Academy", width: 1599, height: 899 },
      schemaType: "AboutPage",
    },
    es: {
      title: "Conoce Nuestra Academia Internacional | UOIA",
      description: "Conoce Universal One International Academy: una comunidad en Conkal, Mérida, con STEAM, idiomas, atletismo y una ruta en Denver.",
      keywords: ["conocer Universal One", "escuela internacional Mérida", "equipo educativo STEAM", "academia internacional Denver"],
      intro: "Universal One International Academy nació de una convicción sencilla pero radical: cada niña y niño merece una educación de clase mundial que desarrolle su intelecto, su cuerpo, su creatividad y su ciudadanía global. La academia reúne STEAM, aprendizaje multilingüe, atletismo y cuidado ambiental en una sola comunidad.",
      sections: [
        {
          heading: "Donde la naturaleza se encuentra con la tecnología",
          body: [
            "UOIA imagina un futuro Solarpunk en el que la tecnología avanzada convive en armonía con el mundo natural. La educación busca preparar a los jóvenes para construir ese futuro con sabiduría, creatividad y compasión.",
            "Esa visión orienta la experiencia en el campus: una comunidad que valora la investigación, los proyectos prácticos, el aire libre y el uso responsable de la tecnología. El enfoque es educativo y aspiracional; no promete un resultado idéntico para cada estudiante.",
          ],
          image: { src: "/manus-storage/uoia_mural_art_7cebb486.jpg", alt: "Estudiantes de UOIA pintando un mural comunitario en el campus de Conkal", width: 1599, height: 899 },
        },
        {
          heading: "Aprender más allá de una sola materia",
          body: [
            "El modelo académico conecta ciencia, tecnología, ingeniería, artes y matemáticas en lugar de tratarlas como lecciones aisladas. La educación multilingüe, el atletismo y el cuidado ambiental forman parte de la experiencia.",
            "Los estudiantes también encuentran música, robótica, ajedrez, artes visuales, capoeira y otras optativas. El objetivo es formular mejores preguntas, colaborar y aplicar lo aprendido en proyectos reales.",
          ],
          links: [
            { href: "/steam-curriculum", label: "Conoce el plan STEAM" },
            { href: "/athletics", label: "Explora atletismo y liderazgo" },
          ],
        },
        {
          heading: "Un equipo y dos campus",
          body: [
            "El campus de Conkal es la comunidad principal de aprendizaje en Yucatán, cerca de Mérida. Denver, Colorado es una ruta separada con sus propias opciones y requisitos; las familias deben confirmar la disponibilidad actual con Admisiones.",
            "El equipo incluye docentes y administradores en aprendizaje académico, idiomas, música, botánica, educación física, robótica, programas internacionales y apoyo estudiantil. Los roles y la disponibilidad pueden cambiar; conviene confirmar los detalles actuales directamente.",
          ],
          links: [{ href: "/contact", label: "Contacta a la academia" }],
        },
        {
          heading: "Visita, pregunta o solicita admisión",
          body: [
            "Las familias pueden solicitar una visita al campus de Mérida, preguntar por Denver o por la opción en línea, o iniciar una solicitud. La visita es opcional y una solicitud no es una cita confirmada.",
          ],
          links: [
            { href: "/schedule-visit", label: "Solicita una visita" },
            { href: "/apply", label: "Inicia una solicitud" },
          ],
        },
      ],
      image: { src: "/manus-storage/uoia_mural_art_7cebb486.jpg", alt: "Estudiantes creando un mural en Universal One International Academy", width: 1599, height: 899 },
      schemaType: "AboutPage",
    },
  },

  AcademyData: {
    en: {
      title: "Academy Data & Progress Reports | UOIA",
      description: "Review Universal One's public September 2026 aggregate learning report, reporting standards, privacy safeguards and monthly publication calendar.",
      keywords: ["academy progress report", "aggregate learning data", "school accountability Mérida", "Universal One academy data"],
      intro: "Universal One publishes aggregate monthly summaries only after the reporting period, source coverage and definitions have been reviewed. Individual learner results stay in private conversations with each family.",
      sections: [
        {
          heading: "What the September 2026 report shows",
          body: [
            "The first public report covers mathematics, reading, languages and digital citizenship. Its purpose is to give families a shared reference for understanding practice, asking better questions and choosing a next step—not to present platform activity as a final grade.",
          ],
          bullets: [
            "29 active mathematics learners",
            "6,506 mathematics questions attempted",
            "82.3% academy-wide mathematics accuracy",
            "77 LIOTA ReadTheory quizzes in the report window",
          ],
        },
        {
          heading: "How to read the data responsibly",
          body: [
            "Each public report identifies its period, source and scope. UOIA does not combine different reporting windows or treat activity in a learning platform as a final academic grade.",
            "Public reports do not include names, aliases, roster rows, individual histories, individual grades or data that could identify a learner. Evidence is meant to support a conversation and adjust practice, not to replace an individual review.",
          ],
          links: [{ href: "/ai-academy", label: "See the AI Academy learning model" }],
        },
        {
          heading: "A clear reporting calendar",
          body: [
            "September 2026 is published. October is listed as verifying and November as planned. Later months appear as published only after their information is validated, so families can distinguish a confirmed update from one still under review.",
          ],
          links: [{ href: "/schedule-visit", label: "Schedule a visit" }],
        },
      ],
      schemaType: "CollectionPage",
    },
    es: {
      title: "Datos y Reportes Académicos | UOIA",
      description: "Consulta el informe público agregado de septiembre de 2026 de Universal One, sus estándares de publicación, privacidad y calendario mensual.",
      keywords: ["reporte de progreso académico", "datos agregados de aprendizaje", "rendición de cuentas escolar Mérida", "datos Universal One"],
      intro: "Universal One publica resúmenes mensuales agregados solo después de revisar el periodo, las fuentes y las definiciones. Los resultados individuales se conversan en privado con cada familia.",
      sections: [
        {
          heading: "Qué muestra el informe de septiembre de 2026",
          body: [
            "El primer informe público cubre matemáticas, lectura, idiomas y ciudadanía digital. Su propósito es dar a las familias una referencia compartida para entender la práctica, hacer mejores preguntas y elegir un siguiente paso, no presentar la actividad de una plataforma como calificación final.",
          ],
          bullets: [
            "29 estudiantes activos de matemáticas",
            "6,506 preguntas de matemáticas intentadas",
            "82.3% de precisión general en matemáticas",
            "77 pruebas LIOTA ReadTheory en la ventana del informe",
          ],
        },
        {
          heading: "Cómo leer los datos con responsabilidad",
          body: [
            "Cada informe público identifica su periodo, fuente y alcance. UOIA no combina ventanas distintas ni trata la actividad en una plataforma como calificación académica final.",
            "Los informes públicos no incluyen nombres, alias, filas de matrícula, historiales individuales, calificaciones individuales ni datos que identifiquen a un estudiante. La evidencia sirve para conversar y ajustar la práctica, no para reemplazar una revisión individual.",
          ],
          links: [{ href: "/ai-academy", label: "Conoce el modelo de la Academia de IA" }],
        },
        {
          heading: "Un calendario claro de reportes",
          body: [
            "Septiembre de 2026 está publicado. Octubre aparece en verificación y noviembre como planeado. Los meses posteriores solo se publican cuando su información ha sido validada, para distinguir una actualización confirmada de una que sigue en revisión.",
          ],
          links: [{ href: "/schedule-visit", label: "Agenda una visita" }],
        },
      ],
      schemaType: "CollectionPage",
    },
  },

  Athletics: {
    en: {
      title: "International Athletics & Student Pathways | UOIA",
      description: "Explore Universal One's structured athletic development pathway for committed student-athletes, with training, competition and academic support.",
      keywords: ["international athletics program", "student athlete training Mérida", "sports and academics Mexico", "athletics pathways"],
      intro: "Universal One's athletics pathway is designed for committed student-athletes who want structured training, competition and academic guidance. Program materials describe international training hubs and residency options; Admissions confirms current eligibility, availability and requirements.",
      sections: [
        {
          heading: "Training, competition and academic support",
          body: [
            "The program combines daily professional training, international club matches and cultural immersion. Students can explore a six-month Mexico and United States pathway or a three-month Denver pathway, depending on current program availability.",
            "Support described in the program includes accommodation, academic and college-placement guidance, and on-site mentorship. These are program features to confirm with Admissions—not guarantees of admission, athletic recruitment or a particular outcome.",
          ],
          links: [{ href: "/contact", label: "Ask about current athletics options" }],
        },
        {
          heading: "Global training hubs",
          body: [
            "The academy presents Denver as a high-altitude performance environment, Vienna as a setting for European tactical immersion, and Mérida as a base for technical mastery and Latin American style. Hub availability and dates must be confirmed for each intake.",
          ],
          bullets: [
            "Denver, Colorado: high-altitude performance training",
            "Vienna, Austria: European tactical immersion",
            "Mérida, Mexico: technical mastery and Latin American style",
          ],
        },
        {
          heading: "Who the pathway is for",
          body: [
            "The athletics program is aimed at dedicated student-athletes ready to elevate their performance in an international setting. It is separate from the academy's academic admissions process and may have its own age, skill, travel and eligibility requirements.",
            "Families should ask about schedules, housing, travel documents, academic alignment, fees and the level of competition before applying. A conversation with Admissions is the right first step.",
          ],
          links: [
            { href: "/apply", label: "Explore admissions" },
            { href: "/steam-curriculum", label: "See the academic pathway" },
          ],
        },
      ],
      image: { src: "/manus-storage/uoia_medal_girl_0bc5e00c.jpg", alt: "Universal One student athlete holding a medal at the Conkal campus", width: 899, height: 1599 },
      schemaType: "WebPage",
    },
    es: {
      title: "Atletismo Internacional y Rutas | UOIA",
      description: "Conoce la ruta de desarrollo deportivo de Universal One para estudiantes atletas, con entrenamiento, competencia y apoyo académico.",
      keywords: ["programa de atletismo internacional", "entrenamiento para estudiantes atletas Mérida", "deporte y academia México", "rutas deportivas"],
      intro: "La ruta de atletismo de Universal One está diseñada para estudiantes atletas comprometidos que buscan entrenamiento estructurado, competencia y orientación académica. Los materiales del programa describen centros internacionales y opciones de residencia; Admisiones confirma elegibilidad, disponibilidad y requisitos actuales.",
      sections: [
        {
          heading: "Entrenamiento, competencia y apoyo académico",
          body: [
            "El programa combina entrenamiento profesional diario, partidos internacionales entre clubes e inmersión cultural. Los estudiantes pueden explorar una ruta de seis meses entre México y Estados Unidos o una ruta de tres meses en Denver, según la disponibilidad actual.",
            "El apoyo descrito incluye alojamiento, orientación académica y para ingreso a la universidad, y acompañamiento presencial. Son características por confirmar con Admisiones, no garantías de admisión, reclutamiento deportivo ni un resultado específico.",
          ],
          links: [{ href: "/contact", label: "Pregunta por las opciones actuales" }],
        },
        {
          heading: "Centros internacionales de entrenamiento",
          body: [
            "La academia presenta Denver como un entorno de alto rendimiento en altitud, Viena como espacio de inmersión táctica europea y Mérida como base para dominio técnico y estilo latinoamericano. La disponibilidad y las fechas deben confirmarse para cada generación.",
          ],
          bullets: [
            "Denver, Colorado: rendimiento en altitud",
            "Viena, Austria: inmersión táctica europea",
            "Mérida, México: dominio técnico y estilo latinoamericano",
          ],
        },
        {
          heading: "Para quién es la ruta",
          body: [
            "El programa se dirige a estudiantes atletas dedicados que quieren elevar su desempeño en un entorno internacional. Es distinto del proceso académico de admisión y puede tener requisitos propios de edad, nivel, viaje y elegibilidad.",
            "Las familias deben preguntar por horarios, alojamiento, documentos de viaje, alineación académica, cuotas y nivel de competencia antes de solicitar. Conversar con Admisiones es el primer paso.",
          ],
          links: [
            { href: "/apply", label: "Conoce Admisiones" },
            { href: "/steam-curriculum", label: "Ve la ruta académica" },
          ],
        },
      ],
      image: { src: "/manus-storage/uoia_medal_girl_0bc5e00c.jpg", alt: "Estudiante atleta de Universal One con una medalla en el campus de Conkal", width: 899, height: 1599 },
      schemaType: "WebPage",
    },
  },

  SkateboardAcademy: {
    en: {
      title: "Skateboard Academy in Mérida | Universal One",
      description: "Skateboard classes with UOIA and NIIK Skate in Conkal, Mérida: public Friday and Saturday sessions plus twice-weekly academy training for kids.",
      keywords: ["skateboard academy Mérida", "kids skateboard classes Conkal", "NIIK Skate", "skateboarding and education"],
      intro: "Universal One International Academy has partnered with NIIK Skate to help children build balance, confidence, creativity and teamwork on a board. Classes take place in Conkal, near Mérida, for first-timers and more experienced riders.",
      sections: [
        {
          heading: "Two ways to learn",
          body: [
            "Academy students can train twice a week during the school day as part of their learning experience. The public can join Friday and Saturday classes in Conkal and Mérida without being enrolled at UOIA.",
            "Both routes welcome beginners and developing skaters. Children progress at their own pace, with coached practice rather than pressure to attempt a trick before they are ready.",
          ],
          links: [{ href: "/contact?program=skateboard-academy", label: "Ask about classes" }],
        },
        {
          heading: "More than learning a trick",
          body: [
            "The program uses skateboarding to develop balance, board control and thoughtful progression. It also creates space for confidence, creativity and respect for other riders.",
          ],
          bullets: [
            "Balance, control and a conscious progression",
            "Confidence to try and recognize small advances",
            "Creativity in finding a personal line",
            "Teamwork, turn-taking and encouragement",
          ],
          image: { src: "/manus-storage/skate-session-18_f7e6b658.webp", alt: "Smiling helmeted learner with a skateboard during a UOIA and NIIK Skate class", width: 1600, height: 1200 },
        },
        {
          heading: "Safety first, then the next step",
          body: [
            "The academy recommends a helmet, knee and elbow pads, and closed-toe shoes. Families should confirm equipment needs, board requirements and their child's readiness with the coach before class.",
            "Do not assume boards or protective gear are supplied. Ask the team to confirm hours, pricing and what to bring before attending.",
          ],
          links: [
            { href: "/contact", label: "Confirm class details" },
            { href: "/athletics", label: "Explore athletics at UOIA" },
          ],
        },
      ],
      image: { src: "/manus-storage/skate-session-18_f7e6b658.webp", alt: "Student smiling with a skateboard at a Universal One NIIK Skate class in Conkal", width: 1600, height: 1200 },
      schemaType: "WebPage",
    },
    es: {
      title: "Academia de Skateboard en Mérida | UOIA",
      description: "Clases de skateboard con UOIA y NIIK Skate en Conkal, Mérida: sesiones públicas viernes y sábados y entrenamiento escolar dos veces por semana.",
      keywords: ["academia de skateboard Mérida", "clases de skate para niños Conkal", "NIIK Skate", "skate y educación"],
      intro: "Universal One International Academy se ha aliado con NIIK Skate para que niñas y niños desarrollen equilibrio, confianza, creatividad y trabajo en equipo sobre la tabla. Las clases son en Conkal, cerca de Mérida, para principiantes y skaters con experiencia.",
      sections: [
        {
          heading: "Dos formas de aprender",
          body: [
            "Los estudiantes de la academia pueden entrenar dos veces por semana durante la jornada escolar como parte de su experiencia educativa. El público puede unirse a las clases de viernes y sábado en Conkal y Mérida sin estar inscrito en UOIA.",
            "Ambas rutas reciben a principiantes y skaters en desarrollo. Cada niño avanza a su ritmo, con práctica guiada y sin presión para intentar un truco antes de estar listo.",
          ],
          links: [{ href: "/contact?program=skateboard-academy", label: "Pregunta por las clases" }],
        },
        {
          heading: "Mucho más que aprender un truco",
          body: [
            "El programa usa el skateboard para desarrollar equilibrio, control de la tabla y progresión consciente. También abre espacio para la confianza, la creatividad y el respeto por los demás.",
          ],
          bullets: [
            "Equilibrio, control y progresión consciente",
            "Confianza para intentar y reconocer avances",
            "Creatividad para encontrar una línea propia",
            "Trabajo en equipo, turnos y ánimo entre compañeros",
          ],
          image: { src: "/manus-storage/skate-session-18_f7e6b658.webp", alt: "Participante con casco sonriendo junto a su tabla en una clase de UOIA y NIIK Skate", width: 1600, height: 1200 },
        },
        {
          heading: "Protección primero, luego el siguiente paso",
          body: [
            "La academia recomienda casco, rodilleras, coderas y calzado cerrado. Las familias deben confirmar con el coach el equipo necesario, los requisitos de la tabla y la preparación de su hijo o hija antes de la clase.",
            "No des por hecho que se proporcionan tablas o protecciones. Pregunta al equipo por horarios, precios y qué llevar antes de asistir.",
          ],
          links: [
            { href: "/contact", label: "Confirma los detalles" },
            { href: "/athletics", label: "Explora el atletismo en UOIA" },
          ],
        },
      ],
      image: { src: "/manus-storage/skate-session-18_f7e6b658.webp", alt: "Estudiante sonriendo con su tabla en una clase de Universal One y NIIK Skate en Conkal", width: 1600, height: 1200 },
      schemaType: "WebPage",
    },
  },

  Worldschool: {
    en: {
      title: "Worldschool Yucatán Family Learning | UOIA",
      description: "Explore the Universal One Worldschool Hub, a family learning project in development in Conkal, near Mérida, with nature, culture and hands-on inquiry.",
      keywords: ["worldschool Mexico", "family learning stays Yucatán", "worldschool hub Conkal", "experiential education"],
      intro: "Universal One Worldschool Hub is a project in development in Conkal, near Mérida. Its proposed family learning stays would bring nature, culture and hands-on exploration together within the academy's eco-community.",
      sections: [
        {
          heading: "Local roots, a wider world",
          body: [
            "The proposed program is designed around learning as a family: time outdoors, cultural connection and practical inquiry in Yucatán. Three themes guide the vision, but the details of the stays still require confirmation.",
            "This is a developing project, not a finished resort or a confirmed camp schedule. The page distinguishes the vision from what has been approved.",
          ],
          links: [{ href: "https://worldschoolyucatan.com/", label: "Visit Worldschool Yucatán" }],
        },
        {
          heading: "What is confirmed today",
          body: [
            "Worldschool Hub is in development. Dates, housing, pricing, facilities and terms require written confirmation before a family makes plans or commitments.",
            "Existing Academy admissions are a separate process from the proposed Worldschool stays. An inquiry is not a reservation, and a conversation does not create an enrollment commitment.",
          ],
        },
        {
          heading: "A conversation before planning",
          body: [
            "Families can read the parent guide and prepare questions about the project, its development status and what a future stay might include. Confirm every material detail in writing before booking travel.",
          ],
          links: [
            { href: "https://worldschoolyucatan.com/parent-guide", label: "Read the parent guide" },
            { href: "/contact", label: "Ask the academy a question" },
          ],
        },
      ],
      image: { src: "/manus-storage/740343477_1461815379314481_5096174174334504212_n_9a838419.jpg", alt: "Members of the Universal One community sharing a learning moment in Yucatán", width: 1600, height: 1200 },
      schemaType: "WebPage",
    },
    es: {
      title: "Worldschool Yucatán y Familias | UOIA",
      description: "Conoce el Worldschool Hub de Universal One, un proyecto de aprendizaje familiar en desarrollo en Conkal, cerca de Mérida, con naturaleza y cultura.",
      keywords: ["worldschool México", "estancias de aprendizaje familiar Yucatán", "worldschool Conkal", "educación experiencial"],
      intro: "Universal One Worldschool Hub es un proyecto en desarrollo en Conkal, cerca de Mérida. Su propuesta de estancias de aprendizaje para familias reuniría naturaleza, cultura y exploración práctica dentro de la eco-comunidad de la academia.",
      sections: [
        {
          heading: "Raíces locales, una mirada al mundo",
          body: [
            "El programa propuesto se organiza alrededor del aprendizaje en familia: tiempo al aire libre, conexión cultural e investigación práctica en Yucatán. Tres ejes orientan la visión, pero los detalles de las estancias aún requieren confirmación.",
            "Es un proyecto en desarrollo, no un complejo terminado ni un calendario de campamento confirmado. La página distingue la visión de lo que ya está aprobado.",
          ],
          links: [{ href: "https://worldschoolyucatan.com/", label: "Visita Worldschool Yucatán" }],
        },
        {
          heading: "Qué está confirmado hoy",
          body: [
            "Worldschool Hub está en desarrollo. Fechas, alojamiento, precios, instalaciones y términos requieren confirmación por escrito antes de que una familia haga planes o asuma compromisos.",
            "Las admisiones de la Academia existente son un proceso separado de las estancias propuestas. Una consulta no es una reservación y una conversación no crea un compromiso de inscripción.",
          ],
        },
        {
          heading: "Una conversación antes de planear",
          body: [
            "Las familias pueden leer la guía para familias y preparar preguntas sobre el proyecto, su estado de desarrollo y lo que podría incluir una estancia futura. Confirma cada detalle importante por escrito antes de reservar viajes.",
          ],
          links: [
            { href: "https://worldschoolyucatan.com/parent-guide", label: "Lee la guía para familias" },
            { href: "/contact", label: "Pregunta a la academia" },
          ],
        },
      ],
      image: { src: "/manus-storage/740343477_1461815379314481_5096174174334504212_n_9a838419.jpg", alt: "Integrantes de la comunidad Universal One compartiendo un momento de aprendizaje en Yucatán", width: 1600, height: 1200 },
      schemaType: "WebPage",
    },
  },

  LearningSoftware: {
    en: {
      title: "Homeschool Curriculum & Learning Software | UOIA",
      description: "Compare Typebridge, StarNet Quest and Amoxcalli homeschool licenses and explore UOIA's wider learning-tool directory for enrolled students and families.",
      keywords: ["homeschool curriculum Mexico", "learning software for schools", "Typebridge StarNet Quest Amoxcalli", "educational licenses"],
      intro: "Universal One brings its learning tools and educational games into one directory. Homeschool families can compare licenses for Typebridge, StarNet Quest and Amoxcalli; enrolled UOIA students use a separate school code for those three tools.",
      sections: [
        {
          heading: "Learning tools in one place",
          body: [
            "The page brings together Typebridge, StarNet Quest, Amoxcalli, Numera, UNI Forex, UNI1 Stars FC and STEAM Arcade. The wider directory is a discovery page; each platform confirms its own access, features and availability.",
          ],
          bullets: [
            "Typebridge for typing and keyboard practice",
            "StarNet Quest for guided learning",
            "Amoxcalli for language and cultural learning",
            "Additional tools and educational games in the directory",
          ],
        },
        {
          heading: "Homeschool curriculum licenses",
          body: [
            "The license options cover Typebridge, StarNet Quest and Amoxcalli only. A family bundle is available for up to four students in the same household; individual tool licenses are also offered.",
            "A homeschool license is a software license, not enrollment in Universal One International Academy. Schools and micro-schools with five or more learners can request a separate quote.",
          ],
          links: [
            { href: "/learning-software#homeschool-licenses", label: "Compare homeschool licenses" },
            { href: "/contact", label: "Ask about a school quote" },
          ],
        },
        {
          heading: "Already enrolled at UOIA?",
          body: [
            "Typebridge, StarNet Quest and Amoxcalli are included for enrolled Universal One students at no additional charge. Families should ask the team to verify and activate access instead of buying a license.",
            "The seven-tool directory is not a list of included entitlements. Each platform confirms its own access, and the school code covers exactly the three included tools.",
          ],
          links: [{ href: "/student-dashboard", label: "Go to Student Hub" }],
        },
      ],
      schemaType: "CollectionPage",
    },
    es: {
      title: "Currículo Homeschool y Software | UOIA",
      description: "Compara licencias homeschool de Typebridge, StarNet Quest y Amoxcalli y explora el directorio de herramientas de aprendizaje de UOIA.",
      keywords: ["currículo homeschool México", "software educativo para escuelas", "Typebridge StarNet Quest Amoxcalli", "licencias educativas"],
      intro: "Universal One reúne sus herramientas de aprendizaje y juegos educativos en un solo directorio. Las familias homeschool pueden comparar licencias de Typebridge, StarNet Quest y Amoxcalli; los estudiantes inscritos en UOIA usan un código escolar separado para esas tres herramientas.",
      sections: [
        {
          heading: "Herramientas de aprendizaje en un solo lugar",
          body: [
            "La página reúne Typebridge, StarNet Quest, Amoxcalli, Numera, UNI Forex, UNI1 Stars FC y STEAM Arcade. El directorio amplio es una página de descubrimiento; cada plataforma confirma su propio acceso, funciones y disponibilidad.",
          ],
          bullets: [
            "Typebridge para mecanografía y teclado",
            "StarNet Quest para aprendizaje guiado",
            "Amoxcalli para aprendizaje de idiomas y cultura",
            "Otras herramientas y juegos educativos en el directorio",
          ],
        },
        {
          heading: "Licencias de currículo homeschool",
          body: [
            "Las opciones de licencia cubren únicamente Typebridge, StarNet Quest y Amoxcalli. Hay un paquete familiar para hasta cuatro estudiantes del mismo hogar y también licencias individuales por herramienta.",
            "Una licencia homeschool es una licencia de software, no una inscripción en Universal One International Academy. Las escuelas y microescuelas con cinco o más estudiantes pueden solicitar una cotización separada.",
          ],
          links: [
            { href: "/learning-software#homeschool-licenses", label: "Compara las licencias" },
            { href: "/contact", label: "Pregunta por una cotización escolar" },
          ],
        },
        {
          heading: "¿Ya estás inscrito en UOIA?",
          body: [
            "Typebridge, StarNet Quest y Amoxcalli están incluidos para estudiantes inscritos de Universal One sin costo adicional. Las familias deben pedir al equipo que verifique y active el acceso en lugar de comprar una licencia.",
            "El directorio de siete herramientas no es una lista de accesos incluidos. Cada plataforma confirma su propio acceso y el código escolar cubre exactamente las tres herramientas incluidas.",
          ],
          links: [{ href: "/student-dashboard", label: "Ir al Centro del estudiante" }],
        },
      ],
      schemaType: "CollectionPage",
    },
  },

  PrivacyPolicy: {
    en: {
      title: "Privacy Policy & Family Data | Universal One",
      description: "Read Universal One's privacy policy: what family and student information is collected, how it is used and shared, and how to make a privacy request.",
      keywords: ["privacy policy", "student data protection", "family privacy academy", "Universal One International Academy"],
      intro: "Universal One International Academy respects the privacy of students, parents, guardians, applicants and visitors. This policy explains what information the website collects, how it is used and the choices available to families. It is effective November 9, 2026.",
      sections: [
        {
          heading: "Information the academy collects",
          body: [
            "Information may include a parent or guardian name, email address, phone number, a student's name and age, city or country, academic interests, program preferences, messages and appointment or application details.",
            "The separate email-verified enrollment workflow collects applicable identity, previous-school, enrollment, vaccination and student-support documents. Payment processing is handled by Stripe; the academy does not store full card numbers or security codes on this website.",
          ],
        },
        {
          heading: "How information is used and shared",
          body: [
            "Information is used to respond to inquiries, process admissions or scholarship requests, schedule visits, provide requested services, communicate with families, maintain records, fulfill merchandise orders and protect the community.",
            "The academy does not sell personal information for money. It shares information only with providers needed to operate services, or when required to protect safety, comply with law or complete a family's request. Public reports use aggregate figures, not individual learner records.",
          ],
        },
        {
          heading: "Privacy choices and requests",
          body: [
            "Families may ask to access, correct, update or delete certain personal information, or to stop non-essential email communications. The academy may need to verify a request and may retain limited information where required or permitted by law.",
            "Children's forms are intended for parents and guardians. If you believe a child provided personal information without appropriate parental involvement, contact Admissions so the request can be reviewed.",
          ],
          links: [{ href: "mailto:admissions@universaloneacademy.com", label: "Contact Admissions about privacy" }],
        },
      ],
      schemaType: "WebPage",
    },
    es: {
      title: "Aviso de Privacidad y Datos | Universal One",
      description: "Consulta el aviso de privacidad de Universal One: qué información familiar y estudiantil se recopila, cómo se usa y cómo solicitar cambios.",
      keywords: ["aviso de privacidad", "protección de datos estudiantiles", "privacidad familiar academia", "Universal One International Academy"],
      intro: "Universal One International Academy respeta la privacidad de estudiantes, padres, tutores, solicitantes y visitantes. Este aviso explica qué información recopila el sitio web, cómo la usa y las opciones disponibles para las familias. Entra en vigor el 9 de noviembre de 2026.",
      sections: [
        {
          heading: "Información que recopila la academia",
          body: [
            "La información puede incluir nombre del padre, madre o tutor, correo electrónico, teléfono, nombre y edad del estudiante, ciudad o país, intereses académicos, preferencias de programa, mensajes y datos de citas o solicitudes.",
            "El proceso separado de inscripción con correo verificado recopila documentos aplicables de identidad, escuela anterior, inscripción, vacunación y apoyo estudiantil. Stripe procesa los pagos; la academia no almacena números completos de tarjetas ni códigos de seguridad en este sitio.",
          ],
        },
        {
          heading: "Cómo se usa y comparte la información",
          body: [
            "La información se usa para responder consultas, procesar solicitudes de admisión o beca, programar visitas, brindar servicios, comunicarse con familias, mantener registros, cumplir pedidos y proteger a la comunidad.",
            "La academia no vende información personal a cambio de dinero. La comparte solo con proveedores necesarios para operar los servicios, o cuando es necesario para proteger la seguridad, cumplir la ley o completar una solicitud. Los reportes públicos usan cifras agregadas, no expedientes individuales.",
          ],
        },
        {
          heading: "Opciones y solicitudes de privacidad",
          body: [
            "Las familias pueden pedir acceso, corrección, actualización o eliminación de cierta información personal, o dejar de recibir correos no esenciales. La academia puede necesitar verificar la solicitud y conservar información limitada cuando la ley lo exija o permita.",
            "Los formularios de menores están dirigidos a padres y tutores. Si consideras que un menor proporcionó información sin la participación apropiada de un adulto, contacta a Admisiones para revisar la solicitud.",
          ],
          links: [{ href: "mailto:admissions@universaloneacademy.com", label: "Contacta a Admisiones" }],
        },
      ],
      schemaType: "WebPage",
    },
  },

  MediaHub: {
    en: {
      title: "Academy Photos, Videos & 10-Year Story | UOIA",
      description: "Explore Universal One's original campus photos, saved YouTube library, social channels and 10-year timeline from Mérida, Yucatán and the wider community.",
      keywords: ["Universal One photos", "academy videos Mérida", "school community gallery", "Universal One 10 years"],
      intro: "Universal One's media hub brings together original campus photography, a saved library of academy videos, social channels and a 10-year timeline. It is a way for families to see the community in motion before a visit.",
      sections: [
        {
          heading: "Original photos and a saved video library",
          body: [
            "The gallery includes real moments from the Conkal campus: learning, sport, community events and everyday school life. The video library is a dated snapshot of more than 130 unique videos, with a link to the official channel for the latest uploads.",
            "Videos load only after a visitor chooses to play them. Each preview uses a privacy-enhanced player and a direct link back to the original source.",
          ],
          links: [{ href: "https://www.youtube.com/@universalonemerida", label: "Visit the official YouTube channel" }],
        },
        {
          heading: "A decade of learning and community",
          body: [
            "The timeline highlights the global athletics program, the community's reach across more than 50 countries and the academy's 10-year anniversary in 2024. These milestones describe the community's story; they are not a promise of a particular outcome for a new student.",
          ],
          bullets: [
            "2020: global athletics program with U.S. residency partnerships",
            "2022: community milestone of more than 50 countries",
            "2024: 10-year anniversary and $150K+ in scholarships awarded",
          ],
        },
        {
          heading: "Follow the journey",
          body: [
            "Families can explore Facebook, Instagram, YouTube and TikTok, or continue to the academy's programs, admissions and contact pages. Social feeds are third-party content and may not display if a platform blocks embedding.",
          ],
          links: [
            { href: "/about", label: "Meet the academy" },
            { href: "/schedule-visit", label: "Request a visit" },
          ],
        },
      ],
      image: { src: "/manus-storage/WhatsAppImage2026-06-23at9.05.07PM_b5b5963b.jpeg", alt: "UOIA educator and students sharing a learning moment at the Mérida campus", width: 1040, height: 780 },
      schemaType: "CollectionPage",
    },
    es: {
      title: "Fotos, Videos e Historia de 10 Años | UOIA",
      description: "Explora fotos originales del campus, la biblioteca de videos, las redes sociales y la trayectoria de 10 años de Universal One en Mérida, Yucatán.",
      keywords: ["fotos Universal One", "videos academia Mérida", "galería de la comunidad escolar", "Universal One 10 años"],
      intro: "El centro de medios de Universal One reúne fotografía original del campus, una biblioteca guardada de videos, canales sociales y una trayectoria de 10 años. Es una forma de conocer la comunidad en movimiento antes de una visita.",
      sections: [
        {
          heading: "Fotos originales y biblioteca de videos",
          body: [
            "La galería incluye momentos reales del campus de Conkal: aprendizaje, deporte, eventos comunitarios y vida escolar cotidiana. La biblioteca es una instantánea fechada de más de 130 videos únicos, con un enlace al canal oficial para las novedades.",
            "Los videos solo se cargan cuando el visitante elige reproducirlos. Cada vista previa usa un reproductor de privacidad mejorada y un enlace directo a la fuente original.",
          ],
          links: [{ href: "https://www.youtube.com/@universalonemerida", label: "Visita el canal oficial de YouTube" }],
        },
        {
          heading: "Una década de aprendizaje y comunidad",
          body: [
            "La trayectoria destaca el programa deportivo global, el alcance de la comunidad en más de 50 países y el décimo aniversario en 2024. Estos hitos describen la historia de la comunidad; no son una promesa de un resultado específico para un nuevo estudiante.",
          ],
          bullets: [
            "2020: programa deportivo global con alianzas de residencia en EE. UU.",
            "2022: hito de más de 50 países en la comunidad",
            "2024: décimo aniversario y más de $150K en becas otorgadas",
          ],
        },
        {
          heading: "Sigue la trayectoria",
          body: [
            "Las familias pueden explorar Facebook, Instagram, YouTube y TikTok, o continuar a los programas, admisiones y contacto. Las redes son contenido de terceros y pueden no mostrarse si la plataforma bloquea la inserción.",
          ],
          links: [
            { href: "/about", label: "Conoce la academia" },
            { href: "/schedule-visit", label: "Solicita una visita" },
          ],
        },
      ],
      image: { src: "/manus-storage/WhatsAppImage2026-06-23at9.05.07PM_b5b5963b.jpeg", alt: "Docente y estudiantes de UOIA compartiendo un momento de aprendizaje en el campus de Mérida", width: 1040, height: 780 },
      schemaType: "CollectionPage",
    },
  },

  AIAcademy: {
    en: {
      title: "AI Academy in Mérida & Online | Universal One",
      description: "Explore UOIA's AI Academy for ages 5–18: a two-hour adaptive academic core, STEAM workshops, school-code tools and on-campus or online learning.",
      keywords: ["AI academy Mérida", "artificial intelligence school Mexico", "online AI program", "robotics and coding"],
      intro: "The AI Academy at Universal One combines a two-hour, AI-supported academic core with hands-on STEAM workshops. The pathway is offered at the Conkal campus and in an online format, with different age pathways for students ages 5–18.",
      sections: [
        {
          heading: "How the morning works",
          body: [
            "Five 20-minute sessions cover mathematics, reading, typing, writing and languages, with four short breaks. Teachers review individual progress and adjust support; the time needed to master a skill varies by student.",
            "After a 30-minute recess and nutrition break, the afternoon moves into STEAM workshops. Students choose electives, work on projects and collaborate with specialist instructors.",
          ],
          bullets: [
            "8:00–10:00: five focused 20-minute sessions",
            "10:00–10:30: outdoor play, snack and movement",
            "10:30–2:30: STEAM workshops and project time",
          ],
          image: { src: "/manus-storage/uoia_botany_garden_def8d4d5.jpg", alt: "UOIA students observing plants in the school botany garden", width: 1599, height: 899 },
        },
        {
          heading: "STEAM electives and school access",
          body: [
            "Electives include business and finance, music and band, chess, robotics, athletics and visual arts. The exact rotation depends on the student's age pathway and the current schedule.",
            "Enrolled students use a school code for exactly three included tools: Typebridge, StarNet Quest and Amoxcalli. The wider seven-tool directory is a discovery list, not a promise that every platform is included.",
          ],
          links: [
            { href: "/steam-curriculum", label: "See the STEAM curriculum" },
            { href: "/learning-software", label: "Explore learning tools" },
          ],
        },
        {
          heading: "On campus or online",
          body: [
            "The Conkal campus offers the full on-campus day. The online pathway adapts the academic core and support for families who cannot attend in person; availability and requirements should be confirmed with Admissions.",
            "Families can book a parent tour, read the parent guide and confirm the student's pathway before applying.",
          ],
          links: [
            { href: "/schedule-visit", label: "Book a parent tour" },
            { href: "/apply", label: "Explore admissions" },
          ],
        },
      ],
      image: { src: "/manus-storage/uoia_botany_garden_def8d4d5.jpg", alt: "Students learning botany and environmental science in the UOIA school garden", width: 1599, height: 899 },
      schemaType: "WebPage",
    },
    es: {
      title: "Academia de IA en Mérida y En Línea | UOIA",
      description: "Conoce la Academia de IA de UOIA para edades de 5 a 18 años: núcleo académico de dos horas, talleres STEAM y rutas presencial o en línea.",
      keywords: ["academia de IA Mérida", "escuela de inteligencia artificial México", "programa de IA en línea", "robótica y programación"],
      intro: "La Academia de IA de Universal One combina un núcleo académico de dos horas con apoyo de IA y talleres STEAM prácticos. La ruta se ofrece en el campus de Conkal y en formato en línea, con caminos por edad para estudiantes de 5 a 18 años.",
      sections: [
        {
          heading: "Cómo funciona la mañana",
          body: [
            "Cinco sesiones de 20 minutos cubren matemáticas, lectura, mecanografía, escritura e idiomas, con cuatro pausas breves. Los docentes revisan el progreso individual y ajustan el apoyo; el tiempo para dominar una habilidad varía.",
            "Después de 30 minutos de recreo y refrigerio, la tarde pasa a talleres STEAM. Los estudiantes eligen optativas, trabajan en proyectos y colaboran con docentes especialistas.",
          ],
          bullets: [
            "8:00–10:00: cinco sesiones enfocadas de 20 minutos",
            "10:00–10:30: juego al aire libre, refrigerio y movimiento",
            "10:30–2:30: talleres STEAM y tiempo de proyecto",
          ],
          image: { src: "/manus-storage/uoia_botany_garden_def8d4d5.jpg", alt: "Estudiantes de UOIA observando plantas en el jardín botánico escolar", width: 1599, height: 899 },
        },
        {
          heading: "Optativas STEAM y acceso escolar",
          body: [
            "Las optativas incluyen negocios y finanzas, música y banda, ajedrez, robótica, atletismo y artes visuales. La rotación exacta depende de la ruta por edad y el horario vigente.",
            "Los estudiantes inscritos usan un código escolar para exactamente tres herramientas incluidas: Typebridge, StarNet Quest y Amoxcalli. El directorio amplio de siete herramientas es una lista de descubrimiento, no una promesa de que todas estén incluidas.",
          ],
          links: [
            { href: "/steam-curriculum", label: "Conoce el plan STEAM" },
            { href: "/learning-software", label: "Explora las herramientas" },
          ],
        },
        {
          heading: "En el campus o en línea",
          body: [
            "El campus de Conkal ofrece la jornada presencial completa. La ruta en línea adapta el núcleo académico y el acompañamiento para familias que no pueden asistir; la disponibilidad y los requisitos deben confirmarse con Admisiones.",
            "Las familias pueden agendar una visita, leer la guía para familias y confirmar la ruta del estudiante antes de solicitar admisión.",
          ],
          links: [
            { href: "/schedule-visit", label: "Agenda una visita" },
            { href: "/apply", label: "Conoce Admisiones" },
          ],
        },
      ],
      image: { src: "/manus-storage/uoia_botany_garden_def8d4d5.jpg", alt: "Estudiantes aprendiendo botánica y ciencias ambientales en el jardín de UOIA", width: 1599, height: 899 },
      schemaType: "WebPage",
    },
  },

  SteamCurriculum: {
    en: {
      title: "STEAM Curriculum & Projects | Universal One",
      description: "See how Universal One integrates science, technology, engineering, arts and mathematics through projects, creative thinking and real-world problem solving.",
      keywords: ["STEAM curriculum Mexico", "science technology engineering arts math", "project-based learning", "international school"],
      intro: "STEAM at Universal One is an integrated approach, not five separate subjects taught in isolation. Science, technology, engineering, arts and mathematics connect through projects that ask students to investigate, design and explain.",
      sections: [
        {
          heading: "Why the arts belong in STEAM",
          body: [
            "A purely technical STEM focus can produce competent specialists. Adding the arts brings creativity, design thinking, communication and a human perspective to the work.",
            "Students learn to use technology—and to create with it. They do not simply memorize formulas; they apply them to problems that need a thoughtful, workable solution.",
          ],
        },
        {
          heading: "The five components",
          body: [
            "Each letter represents a way of thinking that becomes stronger when connected to the others. A project may begin with a scientific question, use technology to measure it, apply engineering to build a response, communicate it through art and test it with mathematics.",
          ],
          bullets: [
            "Science: ask questions, investigate and explain evidence",
            "Technology: choose tools, code and measure",
            "Engineering: design, build and improve",
            "Arts: communicate, imagine and consider the human experience",
            "Mathematics: model, test and quantify",
          ],
        },
        {
          heading: "Project-based learning in practice",
          body: [
            "The curriculum uses real problems rather than isolated theory. In the sustainable water example, students analyze water quality, use sensors and alerts, design pipes and pumps, communicate the system visually and calculate flow and filtration performance.",
            "The goal is not a single correct answer. Students learn to work in teams, revise a design and explain the reasoning behind it.",
          ],
          links: [
            { href: "/ai-academy", label: "See how STEAM fits into the AI Academy" },
            { href: "/athletics", label: "Explore athletics and leadership" },
          ],
        },
      ],
      schemaType: "WebPage",
    },
    es: {
      title: "Plan de Estudios STEAM y Proyectos | UOIA",
      description: "Conoce cómo Universal One integra ciencia, tecnología, ingeniería, artes y matemáticas mediante proyectos y resolución de problemas reales.",
      keywords: ["plan de estudios STEAM México", "ciencia tecnología ingeniería artes matemáticas", "aprendizaje basado en proyectos", "escuela internacional"],
      intro: "STEAM en Universal One es un enfoque integrado, no cinco materias separadas. Ciencia, tecnología, ingeniería, artes y matemáticas se conectan mediante proyectos que piden investigar, diseñar y explicar.",
      sections: [
        {
          heading: "Por qué las artes pertenecen a STEAM",
          body: [
            "Un enfoque puramente técnico de STEM puede formar especialistas competentes. Sumar las artes aporta creatividad, pensamiento de diseño, comunicación y una perspectiva humana.",
            "Los estudiantes aprenden a usar la tecnología y a crear con ella. No solo memorizan fórmulas; las aplican a problemas que requieren una solución pensada y viable.",
          ],
        },
        {
          heading: "Los cinco componentes",
          body: [
            "Cada letra representa una forma de pensar que se fortalece al conectarse con las demás. Un proyecto puede comenzar con una pregunta científica, usar tecnología para medirla, aplicar ingeniería para construir una respuesta, comunicarla mediante el arte y comprobarla con matemáticas.",
          ],
          bullets: [
            "Ciencia: preguntar, investigar y explicar evidencia",
            "Tecnología: elegir herramientas, programar y medir",
            "Ingeniería: diseñar, construir y mejorar",
            "Artes: comunicar, imaginar y considerar la experiencia humana",
            "Matemáticas: modelar, probar y cuantificar",
          ],
        },
        {
          heading: "Aprendizaje basado en proyectos en la práctica",
          body: [
            "El currículo usa problemas reales en lugar de teoría aislada. En el ejemplo del sistema sostenible de agua, los estudiantes analizan la calidad del agua, usan sensores y alertas, diseñan tuberías y bombas, comunican el sistema visualmente y calculan el flujo y la filtración.",
            "El objetivo no es una única respuesta correcta. Los estudiantes aprenden a trabajar en equipo, revisar un diseño y explicar el razonamiento detrás de él.",
          ],
          links: [
            { href: "/ai-academy", label: "Mira STEAM en la Academia de IA" },
            { href: "/athletics", label: "Explora atletismo y liderazgo" },
          ],
        },
      ],
      schemaType: "WebPage",
    },
  },

  Polyglot: {
    en: {
      title: "LIOTA Polyglot Language Program | Universal One",
      description: "Explore English, Spanish, Portuguese and French through UOIA's Polyglot pathway with LIOTA: active speaking, digital practice and campus or online learning.",
      keywords: ["LIOTA polyglot program", "language learning Mérida", "multilingual education Mexico", "English Spanish languages"],
      intro: "The Polyglot Program at Universal One offers English, Spanish, Portuguese and French through a language-learning partnership with LIOTA. UOIA provides the STEAM curriculum, campus community and academic framework; LIOTA's language-specialist team delivers the classes.",
      sections: [
        {
          heading: "Four languages, one connected pathway",
          body: [
            "Language learning is part of the daily UOIA experience rather than an occasional add-on. The pathway combines personalized digital practice, active speaking and presentation, small-group support, and onsite or online options.",
            "Learners can start at different levels. LIOTA's published program describes routes for young learners, professionals and institutions; current placement and availability should be confirmed with the team.",
          ],
          bullets: [
            "English: active speaking, presentations and academic communication",
            "Spanish: communicative practice and real-world tasks",
            "Portuguese: conversation, culture and structured practice",
            "French: structured language learning and cultural immersion",
          ],
        },
        {
          heading: "How LIOTA teaches",
          body: [
            "The published methodology combines an adaptive practice engine, communicative language teaching, live tutoring, gamified progress and authentic cultural content. The approach emphasizes speaking from the first day rather than mechanical memorization.",
            "UOIA integrates that language work into an international school community. Campus learning takes place in Conkal and Mérida; online study is available for families who need a flexible option.",
          ],
          links: [
            { href: "https://languageinstituteoftheamericas.com", label: "Visit LIOTA" },
            { href: "/learning-software", label: "Explore learning tools" },
          ],
        },
        {
          heading: "Partner-reported figures",
          body: [
            "LIOTA reports more than 15 years of language-learning experience, more than 500 learners and 95% satisfaction. These are LIOTA partner data, not results claimed by UOIA, and they do not guarantee an individual learner's fluency or timeline.",
            "Families should ask about placement, class format, fees and the level of daily language practice before enrolling.",
          ],
          links: [{ href: "/contact", label: "Ask about language pathways" }],
        },
      ],
      schemaType: "WebPage",
    },
    es: {
      title: "Programa Políglota LIOTA | Universal One",
      description: "Explora inglés, español, portugués y francés con la ruta Polyglot de UOIA y LIOTA, combinando expresión oral, práctica digital y clases presenciales o en línea.",
      keywords: ["programa políglota LIOTA", "aprendizaje de idiomas Mérida", "educación multilingüe México", "inglés español idiomas"],
      intro: "El Programa Polyglot de Universal One ofrece inglés, español, portugués y francés mediante una alianza de aprendizaje de idiomas con LIOTA. UOIA aporta el currículo STEAM, la comunidad del campus y el marco académico; el equipo especialista de LIOTA imparte las clases.",
      sections: [
        {
          heading: "Cuatro idiomas, una ruta conectada",
          body: [
            "El aprendizaje de idiomas forma parte de la experiencia diaria de UOIA, no un añadido ocasional. La ruta combina práctica digital personalizada, expresión oral y presentaciones, apoyo en grupos pequeños y opciones presenciales o en línea.",
            "Los estudiantes pueden comenzar en distintos niveles. El programa publicado de LIOTA describe rutas para jóvenes, profesionales e instituciones; la ubicación y disponibilidad actuales deben confirmarse con el equipo.",
          ],
          bullets: [
            "Inglés: expresión oral, presentaciones y comunicación académica",
            "Español: práctica comunicativa y tareas del mundo real",
            "Portugués: conversación, cultura y práctica estructurada",
            "Francés: aprendizaje estructurado e inmersión cultural",
          ],
        },
        {
          heading: "Cómo enseña LIOTA",
          body: [
            "La metodología publicada combina un motor de práctica adaptativa, enseñanza comunicativa de idiomas, tutorías en vivo, progreso gamificado y contenido cultural auténtico. El enfoque prioriza hablar desde el primer día en lugar de la memorización mecánica.",
            "UOIA integra ese trabajo lingüístico en una comunidad escolar internacional. El aprendizaje presencial ocurre en Conkal y Mérida; el estudio en línea está disponible para familias que necesitan una opción flexible.",
          ],
          links: [
            { href: "https://languageinstituteoftheamericas.com", label: "Visita LIOTA" },
            { href: "/learning-software", label: "Explora las herramientas" },
          ],
        },
        {
          heading: "Cifras reportadas por el socio",
          body: [
            "LIOTA reporta más de 15 años de experiencia, más de 500 estudiantes y 95% de satisfacción. Son datos del socio LIOTA, no resultados reclamados por UOIA, y no garantizan la fluidez ni el tiempo de aprendizaje de una persona.",
            "Las familias deben preguntar por la evaluación de nivel, el formato de clase, las cuotas y la práctica diaria de idiomas antes de inscribirse.",
          ],
          links: [{ href: "/contact", label: "Pregunta por las rutas de idiomas" }],
        },
      ],
      schemaType: "WebPage",
    },
  },

  TeacherTraining: {
    en: {
      title: "Teacher Training in STEAM, ESL & AI Tools | Mérida, Mexico",
      description: "Live teacher training in STEAM, ESL and AI tools in Mérida, Mexico, onsite or online. Choose 6-week, 3-month or 6-month programs, priced in USD.",
      keywords: ["teacher training Mérida", "STEAM teacher training Mexico", "ESL teacher training abroad", "AI tools for teachers course", "professional development teachers Mexico"],
      intro: "The UOIA Teacher Training Institute offers live professional development for teachers in STEAM, ESL and AI tools. Train onsite at our bilingual academy in Conkal, Mérida, Yucatán, or join the same trainers online. Programs run 6 weeks, 3 months or 6 months; 6 months is the longest option. All fees are quoted and paid in USD from the United States or from outside Mexico.",
      sections: [
        {
          heading: "Three live training strands",
          body: [
            "Each program blends communicative ESL teaching, project-based STEAM learning and responsible use of AI tools for planning, differentiation and feedback. Longer plans add coding, robotics, AI policy and teacher-leadership modules.",
            "Teachers practice in real UOIA classrooms with mentors who teach every day, then present a teaching portfolio at the end of the program.",
          ],
          bullets: [
            "ESL lesson design, assessment and error correction",
            "STEAM projects, Scratch, micro:bit and simple robotics",
            "AI lesson assistants, prompt design and AI literacy",
            "Supervised practicum in UOIA classrooms (onsite)",
            "UOIA Certificate of Completion",
          ],
          links: [{ href: "/teacher-training#programs", label: "Explore programs and tuition" }],
        },
        {
          heading: "Program lengths and formats",
          body: [
            "The 6-week intensive is designed for teachers with a full-time job or a summer break. The 3-month professional educator plan adds practicum and portfolio work. The 6-month advanced educator plan adds leadership, curriculum design and monthly one-on-one mentoring.",
            "Every program is available live onsite in Mérida or live online on Mexico and U.S. Central time, with 60-day replays for the online plan. Optional add-ons include homestays, apartments, airport pickup and Spanish for Teachers.",
          ],
          links: [{ href: "/apply", label: "Apply and reserve a seat" }, { href: "/contact", label: "Ask Admissions about dates and groups" }],
        },
        {
          heading: "USD pricing, groups and visa guidance",
          body: [
            "All program fees are charged in U.S. dollars and paid from the U.S. or abroad by international card or USD bank transfer directly to UOIA in Mérida. Schools and districts can send a team of three or more teachers with group pricing and one shared invoice.",
            "Entry to Mexico depends on nationality. Many visitors, including U.S. citizens, may receive a visitor permit of up to 180 days. Participants are responsible for confirming their eligibility with Mexican authorities; UOIA does not sponsor visas or guarantee entry.",
          ],
          links: [{ href: "/teacher-training#groups", label: "Group pricing and payments" }],
        },
      ],
      faq: [
        { question: "What currency are teacher training fees in?", answer: "All fees are quoted and charged in USD, paid from the United States or outside Mexico directly to UOIA in Mérida, Yucatán." },
        { question: "How long can I study in Mérida?", answer: "Our longest program is 6 months, which fits within the 180-day visitor permit many nationalities receive. We also offer 3-month and 6-week programs." },
        { question: "Is the online teacher training live?", answer: "Yes. Online programs are live virtual classes with UOIA trainers, plus a small amount of guided asynchronous work and 60-day replays." },
      ],
      schemaType: "WebPage",
    },
    es: {
      title: "Formación docente en STEAM, ESL e IA | Mérida, México",
      description: "Formación docente en vivo en STEAM, ESL y herramientas de IA en Mérida, México, presencial o en línea. Programas de 6 semanas, 3 y 6 meses con cuotas en USD.",
      keywords: ["formación docente Mérida", "formación STEAM docentes México", "curso ESL docentes", "herramientas de IA para docentes", "desarrollo profesional docentes México"],
      intro: "El Instituto de Formación Docente de UOIA ofrece desarrollo profesional en vivo para docentes en STEAM, ESL y herramientas de IA. Fórmate de forma presencial en nuestra academia bilingüe de Conkal, Mérida, Yucatán, o en línea con los mismos formadores. Los programas duran 6 semanas, 3 meses o 6 meses; 6 meses es la opción más larga. Todas las cuotas se cotizan y se pagan en USD desde EE. UU. o desde fuera de México.",
      sections: [
        {
          heading: "Tres ejes de formación en vivo",
          body: [
            "Cada programa combina la enseñanza comunicativa de ESL, el aprendizaje STEAM basado en proyectos y el uso responsable de herramientas de IA para planeación, diferenciación y retroalimentación. Los planes más largos agregan programación, robótica, políticas de IA y módulos de liderazgo docente.",
            "Los docentes practican en aulas reales de UOIA con mentores que dan clase todos los días y presentan un portafolio docente al final del programa.",
          ],
          bullets: [
            "Diseño de clases ESL, evaluación y corrección de errores",
            "Proyectos STEAM, Scratch, micro:bit y robótica sencilla",
            "Asistentes de IA, diseño de prompts y alfabetización en IA",
            "Práctica supervisada en aulas de UOIA (presencial)",
            "Certificado de terminación de UOIA",
          ],
          links: [{ href: "/teacher-training#programs", label: "Ver programas y cuotas" }],
        },
        {
          heading: "Duración y formatos",
          body: [
            "El intensivo de 6 semanas está pensado para docentes con empleo de tiempo completo o vacaciones de verano. El plan profesional de 3 meses agrega práctica y portafolio. El plan avanzado de 6 meses agrega liderazgo, diseño curricular y mentoría individual mensual.",
            "Todos los programas están disponibles en vivo presencial en Mérida o en línea con horario México y EE. UU. Central, con repeticiones por 60 días en la modalidad en línea. Los complementos opcionales incluyen familia anfitriona, departamentos, traslado desde el aeropuerto y Español para docentes.",
          ],
          links: [{ href: "/apply", label: "Solicita y reserva tu lugar" }, { href: "/contact", label: "Pregunta a Admisiones por fechas y grupos" }],
        },
        {
          heading: "Cuotas en USD, grupos y visas",
          body: [
            "Todas las cuotas se cobran en dólares estadounidenses y se pagan desde EE. UU. o el extranjero con tarjeta internacional o transferencia en USD directamente a UOIA en Mérida. Las escuelas y distritos pueden enviar un equipo de tres o más docentes con precio grupal y una sola factura.",
            "La entrada a México depende de la nacionalidad. Muchos visitantes, incluidos los ciudadanos de EE. UU., pueden recibir un permiso de visitante de hasta 180 días. Cada participante es responsable de confirmar su elegibilidad ante las autoridades mexicanas; UOIA no patrocina visas ni garantiza la entrada.",
          ],
          links: [{ href: "/teacher-training#groups", label: "Precios grupales y pagos" }],
        },
      ],
      faq: [
        { question: "¿En qué moneda están las cuotas de formación docente?", answer: "Todas las cuotas se cotizan y cobran en USD, pagadas desde EE. UU. o fuera de México directamente a UOIA en Mérida, Yucatán." },
        { question: "¿Cuánto tiempo puedo estudiar en Mérida?", answer: "Nuestro programa más largo es de 6 meses, compatible con el permiso de visitante de 180 días que reciben muchas nacionalidades. También ofrecemos programas de 3 meses y de 6 semanas." },
        { question: "¿La formación en línea es en vivo?", answer: "Sí. Los programas en línea son clases virtuales en vivo con formadores de UOIA, más una pequeña cantidad de trabajo asincrónico guiado y repeticiones por 60 días." },
      ],
      schemaType: "WebPage",
    },
  },

  CoachTraining: {
    en: {
      title: "International Coach Training in Mérida & Denver",
      description: "Explore UOIA and LIOTA's six-month ESL and STEAM coach-training pathway: five months in Mérida and an eligible one-month supervised Denver residency.",
      keywords: ["international coach training", "coach certification Mérida", "Denver campus residency", "youth sports coaching"],
      intro: "The UOIA and LIOTA Global Intensive is a six-month pathway for aspiring student coaches: five months of ESL and STEAM training in Mérida, followed by an eligible one-month supervised residency at the Denver campus. It is a coach-development and cultural-immersion program, not an Au Pair or employment placement.",
      sections: [
        {
          heading: "Five months of preparation in Mérida",
          body: [
            "The Mérida phase builds language-teaching craft, technology-enabled learning, STEAM facilitation, supervised practice and a professional portfolio. Participants observe, micro-teach, receive feedback and prepare for residency requirements.",
            "The curriculum covers communicative language teaching, AI learning tools, coding, robotics, design thinking, project-based learning and professional communication.",
          ],
          bullets: [
            "Language teaching craft with LIOTA methodology",
            "Technology-enabled learning and safe AI use",
            "STEAM facilitation, coding and robotics",
            "Practice, mentorship and feedback cycles",
            "Portfolio and residency readiness",
          ],
        },
        {
          heading: "The Denver residency",
          body: [
            "The one-month residency is subject to eligibility, travel and payment requirements. Room and board during the approved campus stay are included; participants arrange and pay for their own round-trip flight.",
            "The residency includes supervised language and STEAM activities, professional observation, cultural immersion and final portfolio work. Placement is coordinated after the requirements are complete.",
          ],
          links: [{ href: "/apply", label: "Apply for Coach Training" }],
        },
        {
          heading: "Who the program is for",
          body: [
            "The pathway is designed for future educators and mentors who want a practical foundation in language learning, AI tools and STEAM facilitation. It is not a job-placement program and does not promise employment or a particular career outcome.",
            "Applicants should ask about eligibility, schedules, travel documents, fees, housing and residency placement before making a commitment.",
          ],
          links: [{ href: "/contact", label: "Ask about eligibility" }],
        },
      ],
      schemaType: "WebPage",
    },
    es: {
      title: "Formación Internacional de Coaches | UOIA",
      description: "Conoce la formación de seis meses en ESL y STEAM de UOIA y LIOTA: cinco meses en Mérida y una residencia supervisada de un mes en Denver.",
      keywords: ["formación internacional de coaches", "certificación de coaches Mérida", "residencia en Denver", "entrenamiento juvenil"],
      intro: "El Global Intensive de UOIA y LIOTA es una ruta de seis meses para futuros coaches: cinco meses de formación en ESL y STEAM en Mérida, seguidos de una residencia supervisada de un mes en Denver, sujeta a elegibilidad. Es un programa de desarrollo de coaches e inmersión cultural, no un programa Au Pair ni de colocación laboral.",
      sections: [
        {
          heading: "Cinco meses de preparación en Mérida",
          body: [
            "La etapa en Mérida desarrolla el arte de enseñar idiomas, el aprendizaje apoyado en tecnología, la facilitación STEAM, la práctica supervisada y un portafolio profesional. Los participantes observan, dan microclases, reciben retroalimentación y se preparan para los requisitos de la residencia.",
            "El currículo cubre enseñanza comunicativa de idiomas, herramientas de IA, programación, robótica, pensamiento de diseño, aprendizaje basado en proyectos y comunicación profesional.",
          ],
          bullets: [
            "Enseñanza de idiomas con metodología LIOTA",
            "Aprendizaje con tecnología y uso seguro de IA",
            "Facilitación STEAM, programación y robótica",
            "Práctica, mentoría y ciclos de retroalimentación",
            "Portafolio y preparación para la residencia",
          ],
        },
        {
          heading: "La residencia en Denver",
          body: [
            "La residencia de un mes está sujeta a requisitos de elegibilidad, viaje y pago. El hospedaje y los alimentos durante la estancia aprobada están incluidos; cada participante organiza y paga su vuelo de ida y vuelta.",
            "La residencia incluye actividades supervisadas de idiomas y STEAM, observación profesional, inmersión cultural y trabajo final de portafolio. La asignación se coordina una vez cumplidos los requisitos.",
          ],
          links: [{ href: "/apply", label: "Solicita la formación" }],
        },
        {
          heading: "Para quién es el programa",
          body: [
            "La ruta está diseñada para futuros educadores y mentores que buscan una base práctica en aprendizaje de idiomas, herramientas de IA y facilitación STEAM. No es un programa de colocación laboral ni promete empleo o un resultado profesional específico.",
            "Los solicitantes deben preguntar por elegibilidad, horarios, documentos de viaje, cuotas, alojamiento y asignación de residencia antes de comprometerse.",
          ],
          links: [{ href: "/contact", label: "Pregunta por la elegibilidad" }],
        },
      ],
      schemaType: "WebPage",
    },
  },

  Merch: {
    en: {
      title: "Universal One & LIOTA Merchandise | UOIA",
      description: "Explore the LIOTA × UOIA collection of shirts, caps and books for learners, families and educators, with prices in Mexican pesos and secure checkout.",
      keywords: ["Universal One merchandise", "LIOTA UOIA apparel", "academy clothing", "knowledge seeker shirt"],
      intro: "The LIOTA × UOIA collection includes shirts, caps and books for learners, families, educators and Knowledge Seekers. Prices are shown in Mexican pesos, and availability should be confirmed with the academy before purchase.",
      sections: [
        {
          heading: "A collection for the community",
          body: [
            "The catalogue presents apparel and books from LIOTA Institute and Universal One International Academy. Product pages show the available design, brand, description and price.",
            "Items are fulfilled through the academy. Families should check color, size and availability before completing an order; the academy confirms delivery or pickup after payment.",
          ],
          links: [{ href: "/contact", label: "Check availability" }],
        },
        {
          heading: "Ordering and payment",
          body: [
            "Checkout is handled securely through Stripe in a new tab. The academy does not store full card numbers on this website. If checkout cannot start, contact the academy for help rather than submitting payment details by email.",
          ],
          bullets: [
            "Prices displayed in Mexican pesos (MXN)",
            "Secure Stripe checkout",
            "Delivery or pickup confirmed after payment",
            "Contact the team for colors, sizes and availability",
          ],
        },
      ],
      schemaType: "CollectionPage",
    },
    es: {
      title: "Productos de Universal One y LIOTA | UOIA",
      description: "Explora la colección LIOTA × UOIA de camisetas, gorras y libros para estudiantes, familias y educadores, con precios en pesos y pago seguro.",
      keywords: ["productos Universal One", "ropa LIOTA UOIA", "artículos de la academia", "camiseta Knowledge Seeker"],
      intro: "La colección LIOTA × UOIA incluye camisetas, gorras y libros para estudiantes, familias, educadores y Knowledge Seekers. Los precios se muestran en pesos mexicanos y la disponibilidad debe confirmarse con la academia antes de comprar.",
      sections: [
        {
          heading: "Una colección para la comunidad",
          body: [
            "El catálogo presenta ropa y libros de LIOTA Institute y Universal One International Academy. Cada producto muestra el diseño, la marca, la descripción y el precio disponible.",
            "Los artículos se solicitan a través de la academia. Las familias deben confirmar color, talla y disponibilidad antes de completar un pedido; la academia confirma la entrega o recolección después del pago.",
          ],
          links: [{ href: "/contact", label: "Consulta disponibilidad" }],
        },
        {
          heading: "Pedidos y pago",
          body: [
            "El pago se procesa de forma segura con Stripe en una pestaña nueva. La academia no almacena números completos de tarjetas en este sitio. Si el pago no inicia, contacta a la academia en lugar de enviar datos de tarjeta por correo.",
          ],
          bullets: [
            "Precios en pesos mexicanos (MXN)",
            "Pago seguro con Stripe",
            "Entrega o recolección confirmada después del pago",
            "Consulta colores, tallas y disponibilidad con el equipo",
          ],
        },
      ],
      schemaType: "CollectionPage",
    },
  },

  Blog: {
    en: {
      title: "Academy News & Learning Insights | Universal One",
      description: "Read news, announcements and learning insights from Universal One International Academy, covering STEAM, languages, athletics and community life.",
      keywords: ["Universal One blog", "international education insights", "STEAM learning articles", "Mérida academy news"],
      intro: "The Universal One blog shares stories, announcements and perspectives from the academy community. Posts may cover STEAM learning, multilingual education, athletics, events, alumni and life at the Conkal campus near Mérida.",
      sections: [
        {
          heading: "What you will find",
          body: [
            "The blog collects published updates from the academy's content team. Categories include news, announcements, academics, athletics, events, alumni, Solarpunk, Polyglot and STEAM.",
            "The page loads published posts from the academy's CMS. If no posts are available yet, the page says so rather than inventing articles or dates.",
          ],
        },
        {
          heading: "A note on published content",
          body: [
            "Individual articles may reflect a particular moment, program or event. Families should confirm current schedules, fees, eligibility and availability with Admissions before making a decision.",
            "The blog is separate from private application, enrollment and student records. It does not publish individual learner data or private family information.",
          ],
          links: [
            { href: "/about", label: "Learn about the academy" },
            { href: "/contact", label: "Contact Admissions" },
          ],
        },
      ],
      schemaType: "CollectionPage",
    },
    es: {
      title: "Noticias y Aprendizaje | Universal One",
      description: "Lee noticias, anuncios y perspectivas de Universal One International Academy sobre STEAM, idiomas, atletismo y vida comunitaria.",
      keywords: ["blog Universal One", "perspectivas educativas internacionales", "artículos STEAM", "noticias academia Mérida"],
      intro: "El blog de Universal One comparte historias, anuncios y perspectivas de la comunidad de la academia. Los artículos pueden tratar STEAM, educación multilingüe, atletismo, eventos, egresados y la vida en el campus de Conkal, cerca de Mérida.",
      sections: [
        {
          heading: "Qué encontrarás",
          body: [
            "El blog reúne actualizaciones publicadas por el equipo de contenido. Las categorías incluyen noticias, anuncios, vida académica, deportes, eventos, egresados, Solarpunk, Políglota y STEAM.",
            "La página carga publicaciones del CMS de la academia. Si aún no hay artículos, lo indica en lugar de inventar textos o fechas.",
          ],
        },
        {
          heading: "Una nota sobre el contenido publicado",
          body: [
            "Cada artículo puede reflejar un momento, programa o evento específico. Las familias deben confirmar horarios, cuotas, elegibilidad y disponibilidad actuales con Admisiones antes de tomar una decisión.",
            "El blog es distinto de las solicitudes, la inscripción y los expedientes privados. No publica datos individuales de estudiantes ni información privada de familias.",
          ],
          links: [
            { href: "/about", label: "Conoce la academia" },
            { href: "/contact", label: "Contacta a Admisiones" },
          ],
        },
      ],
      schemaType: "CollectionPage",
    },
  },
};

export function seoPageContent(page: PageKey, language: "en" | "es"): SeoPage | undefined {
  return pages[page]?.[language];
}

export function clampDescription(value: string, limit = 160): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= limit) return normalized;
  const sliced = normalized.slice(0, limit - 1);
  const boundary = sliced.lastIndexOf(" ");
  return `${sliced.slice(0, boundary > 80 ? boundary : limit - 1).replace(/[.,;:!?-]+$/, "")}.`;
}
