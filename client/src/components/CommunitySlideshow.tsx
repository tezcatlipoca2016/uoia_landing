import EditorialPhotoCarousel, { type EditorialPhotoSlide } from "./EditorialPhotoCarousel";
import { recentInstagramHighlights } from "@/lib/recentInstagramHighlights";

type CommunitySlideshowProps = { isSpanish: boolean };

const slides: EditorialPhotoSlide[] = [
  {
    src: "/manus-storage/WhatsAppImage2026-06-23at9.05.07PM_b5b5963b.jpeg",
    alt: "UOIA educator with students on the Mérida campus",
    altEs: "Educador de UOIA con estudiantes en el campus de Mérida",
    en: { title: "A school community that knows each learner", body: "Real people. Real mentoring. A place to grow." },
    es: { title: "Una comunidad escolar que conoce a cada estudiante", body: "Personas reales. Acompañamiento real. Un lugar para crecer." },
  },
  {
    src: "/manus-storage/740343477_1461815379314481_5096174174334504212_n_9a838419.jpg",
    alt: "UOIA community gathering at the Yucatán coast",
    altEs: "La comunidad de UOIA reunida en la costa de Yucatán",
    en: { title: "Learning connected to life", body: "Community, culture, and the Yucatán are part of the experience." },
    es: { title: "Aprendizaje conectado con la vida", body: "La comunidad, la cultura y Yucatán forman parte de la experiencia." },
  },
  {
    src: "/manus-storage/740462135_1461814692647883_4355354669969808036_n_a96aba37.jpg",
    alt: "UOIA students playing football together",
    altEs: "Estudiantes de UOIA jugando juntos al fútbol americano",
    en: { title: "Teamwork beyond the classroom", body: "Movement, confidence, and connection matter too." },
    es: { title: "Trabajo en equipo más allá del aula", body: "El movimiento, la confianza y la conexión también importan." },
  },
  {
    src: "/manus-storage/student-community-moment_5afc1231.jpg",
    alt: "UOIA students spending time together on campus",
    altEs: "Estudiantes de UOIA conviviendo en el campus",
    en: { title: "Belonging is part of learning", body: "A warm school day includes friendships, conversation, and time to reset." },
    es: { title: "Pertenecer también es aprender", body: "Un día escolar cálido incluye amistades, conversación y tiempo para recargar energía." },
  },
  {
    src: "/manus-storage/welcome-back-family_e54aead4.jpg",
    alt: "UOIA family at a welcome back to school celebration",
    altEs: "Familia de UOIA en una celebración de regreso a clases",
    en: { title: "Families are part of the journey", body: "Every return to school starts with a community ready to welcome each learner." },
    es: { title: "Las familias son parte del camino", body: "Cada regreso a clases comienza con una comunidad lista para recibir a cada estudiante." },
  },
  {
    src: "/manus-storage/welcome-back-student_a382c349.jpg",
    alt: "UOIA student at a welcome back to school celebration",
    altEs: "Estudiante de UOIA en una celebración de regreso a clases",
    en: { title: "A confident start", body: "Students arrive ready to learn, connect, and build the next chapter together." },
    es: { title: "Un inicio con confianza", body: "Los estudiantes llegan listos para aprender, conectar y construir juntos el siguiente capítulo." },
  },
  {
    src: "/manus-storage/mindfulness-mural_ca80e055.jpg",
    alt: "UOIA students practicing mindfulness in front of a colorful campus mural",
    altEs: "Estudiantes de UOIA practicando atención plena frente a un mural colorido del campus",
    en: { title: "Mind, body, and attention", body: "Well-being practices help students arrive present for learning and community." },
    es: { title: "Mente, cuerpo y atención", body: "Las prácticas de bienestar ayudan a los estudiantes a estar presentes para aprender y convivir." },
  },
  {
    src: "/manus-storage/investigate-experiment-learn_0d7d80b9.jpg",
    alt: "UOIA educator in front of a colorful campus learning mural",
    altEs: "Educador de UOIA frente a un mural colorido dedicado al aprendizaje",
    en: { title: "Investigate, experiment, and learn", body: "The campus reinforces curiosity as a daily learning habit." },
    es: { title: "Investiga, experimenta y aprende", body: "El campus refuerza la curiosidad como un hábito diario de aprendizaje." },
  },
  ...recentInstagramHighlights.map((slide, index) => ({ ...slide, altEs: [
    "Gráfico publicado por UOIA sobre el aprendizaje del arte y una actividad de dibujo creativo",
    "Gráfico publicado por UOIA sobre el aprendizaje del inglés con estudiantes alrededor de una mesa de actividades",
    "Gráfico publicado por UOIA sobre el aprendizaje comunitario con adultos y estudiantes compartiendo una actividad",
  ][index] })),
];

export default function CommunitySlideshow({ isSpanish }: CommunitySlideshowProps) {
  return <EditorialPhotoCarousel slides={slides} isSpanish={isSpanish} label={isSpanish ? "Vida en Universal One" : "Life at Universal One"} id="community-gallery" priority />;
}
