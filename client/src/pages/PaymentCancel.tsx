import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { XCircle, ArrowLeft, CreditCard, MessageCircle } from "lucide-react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";

export default function PaymentCancel() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const params = new URLSearchParams(useSearch());
  const isMerchandise = params.get("type") === "merch";
  const copy = isSpanish ? {
    merchandiseHeading: "Compra cancelada",
    applicationHeading: "Pago cancelado",
    merchandiseIntro: "No se completó ningún pago. Los productos LIOTA × UOIA que seleccionaste siguen disponibles para cuando decidas continuar.",
    applicationIntro: "No te preocupes: tu solicitud sigue guardada y tu lugar continúa disponible. Puedes completar el pago de tu depósito cuando decidas continuar.",
    merchandiseCardTitle: "Tu carrito está listo para cuando decidas continuar",
    applicationCardTitle: "Tu solicitud está a salvo",
    merchandiseDetails: [
      "No se realizó ningún cargo a tu tarjeta.",
      "Puedes volver a la tienda y seleccionar los productos nuevamente en cualquier momento.",
      "Contacta a la academia si tienes dudas sobre disponibilidad, tallas, entrega o recolección.",
    ],
    applicationDetails: [
      "Los datos de tu solicitud se han guardado en nuestro sistema.",
      "Nuestro equipo de admisiones revisará tu solicitud de todas formas.",
      "Puedes regresar a pagar tu depósito en cualquier momento.",
      "Contáctanos si necesitas ayuda con el pago o tienes alguna duda.",
    ],
    merchandiseRetry: "Volver a la tienda",
    applicationRetry: "Intentar el pago de nuevo",
  } : {
    merchandiseHeading: "Checkout Cancelled",
    applicationHeading: "Payment Cancelled",
    merchandiseIntro: "No payment was completed. Your selected LIOTA × UOIA merchandise remains available whenever you are ready.",
    applicationIntro: "No worries — your application is still saved and your spot is still available. You can complete your deposit whenever you are ready.",
    merchandiseCardTitle: "Your Cart Is Ready When You Are",
    applicationCardTitle: "Your Application is Safe",
    merchandiseDetails: [
      "No charge was made to your card.",
      "You can return to the shop and select products again at any time.",
      "Contact the academy if you have a question about availability, sizing, delivery, or pickup.",
    ],
    applicationDetails: [
      "Your application details have been saved in our system.",
      "Our admissions team will still review your application.",
      "You can return to pay your deposit at any time.",
      "Contact us if you need help with payment or have questions.",
    ],
    merchandiseRetry: "Return to Shop",
    applicationRetry: "Try Payment Again",
  };
  const heading = isMerchandise ? copy.merchandiseHeading : copy.applicationHeading;
  const intro = isMerchandise ? copy.merchandiseIntro : copy.applicationIntro;
  const returnPath = isMerchandise ? "/merch" : "/apply";
  const retryLabel = isMerchandise ? copy.merchandiseRetry : copy.applicationRetry;
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50">
      <NavBar />
      <div className="flex items-center justify-center min-h-screen pt-20 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-lg w-full text-center"
        >
          {/* Cancel Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="flex justify-center mb-6"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-orange-400 to-red-400 rounded-full flex items-center justify-center shadow-2xl">
              <XCircle className="w-14 h-14 text-white" />
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-4xl font-bold text-gray-900 mb-3"
          >
            {heading}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-lg text-gray-600 mb-8"
          >
            {intro}
          </motion.p>

          {/* Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white border border-orange-100 rounded-2xl p-6 mb-8 shadow-lg text-left"
          >
            <h2 className="text-lg font-bold text-gray-900 mb-4">{isMerchandise ? copy.merchandiseCardTitle : copy.applicationCardTitle}</h2>
            <div className="space-y-3">
              {(isMerchandise ? copy.merchandiseDetails : copy.applicationDetails).map((text, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-teal-500 mt-2 flex-shrink-0" />
                  <p className="text-gray-600 text-sm">{text}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Link href={returnPath}>
              <Button className="bg-teal-600 hover:bg-teal-700 text-white gap-2 w-full sm:w-auto">
                <CreditCard className="w-4 h-4" />
                {retryLabel}
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline" className="gap-2 w-full sm:w-auto border-teal-300 text-teal-700 hover:bg-teal-50">
                <MessageCircle className="w-4 h-4" />
                {isSpanish ? "Contactar a admisiones" : "Contact Admissions"}
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="gap-2 w-full sm:w-auto">
                <ArrowLeft className="w-4 h-4" />
                {isSpanish ? "Volver al inicio" : "Return Home"}
              </Button>
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-sm text-gray-400 mt-8"
          >
            {isSpanish ? "¿Necesitas ayuda? Escríbenos a" : "Need help? Email us at"}{" "}
            <a href="mailto:info@universaloneacademy.com" className="text-teal-600 hover:underline">
              info@universaloneacademy.com
            </a>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
