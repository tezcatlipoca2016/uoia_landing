import { useNativeStaticCopy } from "@/lib/nativeStaticCopy";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight, Home, FileText } from "lucide-react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

export default function PaymentSuccess() {
  const nativeCopy = useNativeStaticCopy();
  const search = useSearch();
  const { language } = useLanguage();
  const params = new URLSearchParams(search);
  const leadId = params.get("lead_id");
  const isAssessment = params.get("type") === "assessment";
  const isMerchandise = params.get("type") === "merch";

  const assessmentSteps = [
    { step: "1", icon: "✅", text: "Your $99 Application & Assessment Fee has been received and your registration for the 2026–2027 school year is confirmed." },
    { step: "2", icon: "📞", text: "Our Admissions team will contact you within 24–48 hours to schedule your child's assessment session." },
    { step: "3", icon: "📋", text: "Your child will complete 6 assessments: Mathematics, Reading (English), Reading (Spanish), Typing Skills, an Art Piece, and a Writing Sample." },
    { step: "4", icon: "🎯", text: "Based on results, we will place your child in the right learning track and send you a personalized academic plan." },
    { step: "5", icon: "🎓", text: "Once placed, you will receive your official enrollment confirmation and 2026–2027 start date." },
  ];

  const depositSteps = [
    { step: "1", text: "Our admissions team will review your application within 48 hours." },
    { step: "2", text: "You will receive a confirmation email with your enrollment details." },
    { step: "3", text: "An admissions counselor will contact you to schedule your welcome call." },
    { step: "4", text: "You'll receive your official Student ID and program start details." },
  ];
  const merchandiseSteps = language === "es"
    ? [
        { step: "1", text: "Stripe confirmó tu pago de forma segura." },
        { step: "2", text: "La academia revisará tu pedido y confirmará la entrega o recolección." },
        { step: "3", text: "Te contactaremos con cualquier detalle adicional sobre disponibilidad, tallas o entrega." },
      ]
    : [
        { step: "1", text: "Stripe confirmed your payment securely." },
        { step: "2", text: "The academy will review your order and confirm delivery or pickup." },
        { step: "3", text: "We will contact you with any remaining availability, sizing, or delivery details." },
      ];

  const heading = isMerchandise
    ? (language === "es" ? "¡Pedido confirmado!" : "Order confirmed!")
    : isAssessment ? "Assessment Fee Paid! 🎉" : "Payment Confirmed!";
  const intro = isMerchandise
    ? (language === "es" ? "Gracias por apoyar a la comunidad LIOTA × UOIA. Hemos recibido tu pago." : "Thank you for supporting the LIOTA × UOIA community. We received your payment.")
    : isAssessment
      ? "Your registration for the 2026–2027 school year is confirmed. Your child's assessment will be scheduled within 24–48 hours."
      : "Your enrollment deposit has been received. Welcome to the Universal One International Academy family!";
  const nextSteps = isMerchandise ? merchandiseSteps : isAssessment ? assessmentSteps : depositSteps;

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50">
      <NavBar />
      <div className="flex items-center justify-center min-h-screen pt-20 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-lg w-full text-center"
        >
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="flex justify-center mb-6"
          >
            <div className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl ${
              isAssessment
                ? "bg-gradient-to-br from-amber-400 to-orange-500"
                : isMerchandise ? "bg-gradient-to-br from-sky-500 to-teal-600" : "bg-gradient-to-br from-teal-400 to-emerald-500"
            }`}>
              {isAssessment ? (
                <span className="text-5xl">📋</span>
              ) : (
                <CheckCircle className="w-14 h-14 text-white" />
              )}
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-4xl font-bold text-gray-900 mb-3"
          >
            {nativeCopy(heading)}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-lg text-gray-600 mb-8"
          >
            {nativeCopy(intro)}
          </motion.p>

          {/* Assessment subjects banner */}
          {isAssessment && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-5 mb-6"
            >
              <p className="text-amber-800 text-sm font-bold mb-3">{nativeCopy("Your child's assessment includes:")}</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { icon: "🔢", label: "Math" },
                  { icon: "📖", label: "Reading EN" },
                  { icon: "📚", label: "Reading ES" },
                  { icon: "⌨️", label: "Typing" },
                  { icon: "🎨", label: "Art Piece" },
                  { icon: "✍️", label: "Writing" },
                ].map(item => (
                  <div key={nativeCopy(item.label)} className="bg-white rounded-xl p-2 border border-amber-100 text-center">
                    <div className="text-xl mb-1">{item.icon}</div>
                    <div className="text-xs font-semibold text-gray-700">{nativeCopy(item.label)}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Lead ID Card */}
          {leadId && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className={`border rounded-2xl p-6 mb-8 shadow-lg ${
                isAssessment ? "bg-amber-50 border-amber-200" : "bg-white border-teal-200"
              }`}
            >
              <p className="text-sm text-gray-500 mb-1">{nativeCopy("Your Application Lead ID")}</p>
              <p className={`text-3xl font-bold tracking-widest font-mono ${
                isAssessment ? "text-amber-600" : "text-teal-600"
              }`}>{leadId}</p>
              <p className="text-sm text-gray-500 mt-2">{nativeCopy("Save this ID to track your application status")}</p>
            </motion.div>
          )}

          {/* Next Steps */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white rounded-2xl p-6 mb-8 shadow-lg text-left"
          >
            <h2 className="text-lg font-bold text-gray-900 mb-4">{nativeCopy("What Happens Next?")}</h2>
            <div className="space-y-3">
              {nextSteps.map((item) => (
                <div key={item.step} className="flex items-start gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5 ${
                    isAssessment ? "bg-amber-100 text-amber-700" : "bg-teal-100 text-teal-700"
                  }`}>
                    {("icon" in item ? (item as { icon: string; step: string; text: string }).icon : item.step)}
                  </div>
                  <p className="text-gray-600 text-sm">{nativeCopy(item.text)}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            {leadId && (
              <Link href={`/portal?leadId=${leadId}`}>
                <Button className="bg-teal-600 hover:bg-teal-700 text-white gap-2 w-full sm:w-auto">
                  <FileText className="w-4 h-4" />
                  {nativeCopy(" Track My Application ")}</Button>
              </Link>
            )}
            {isMerchandise && (
              <Link href="/merch">
                <Button className="bg-teal-600 hover:bg-teal-700 text-white gap-2 w-full sm:w-auto">
                  <ArrowRight className="w-4 h-4" />
                  {language === "es" ? "Volver a la tienda" : "Back to the shop"}
                </Button>
              </Link>
            )}
            <Link href="/">
              <Button variant="outline" className="gap-2 w-full sm:w-auto border-teal-300 text-teal-700 hover:bg-teal-50">
                <Home className="w-4 h-4" />
                {nativeCopy(" Return Home ")}</Button>
            </Link>
          </motion.div>

          {/* Contact Note */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-sm text-gray-400 mt-8"
          >
            {nativeCopy(" Questions? Email us at")}{" "}
            <a href="mailto:info@universaloneacademy.com" className="text-teal-600 hover:underline">
              info@universaloneacademy.com
            </a>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
