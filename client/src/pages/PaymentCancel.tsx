import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { XCircle, ArrowLeft, CreditCard, MessageCircle } from "lucide-react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";

export default function PaymentCancel() {
  const params = new URLSearchParams(useSearch());
  const isMerchandise = params.get("type") === "merch";
  const heading = isMerchandise ? "Checkout Cancelled" : "Payment Cancelled";
  const intro = isMerchandise
    ? "No payment was completed. Your selected LIOTA × UOIA merchandise remains available whenever you are ready."
    : "No worries — your application is still saved and your spot is still available. You can complete your deposit whenever you are ready.";
  const returnPath = isMerchandise ? "/merch" : "/apply";
  const retryLabel = isMerchandise ? "Return to Shop" : "Try Payment Again";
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
            <h2 className="text-lg font-bold text-gray-900 mb-4">{isMerchandise ? "Your Cart Is Ready When You Are" : "Your Application is Safe"}</h2>
            <div className="space-y-3">
              {(isMerchandise ? [
                "No charge was made to your card.",
                "You can return to the shop and select products again at any time.",
                "Contact the academy if you have a question about availability, sizing, delivery, or pickup.",
              ] : [
                "Your application details have been saved in our system.",
                "Our admissions team will still review your application.",
                "You can return to pay your deposit at any time.",
                "Contact us if you need help with payment or have questions.",
              ]).map((text, i) => (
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
                Contact Admissions
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="gap-2 w-full sm:w-auto">
                <ArrowLeft className="w-4 h-4" />
                Return Home
              </Button>
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-sm text-gray-400 mt-8"
          >
            Need help? Email us at{" "}
            <a href="mailto:info@universaloneacademy.com" className="text-teal-600 hover:underline">
              info@universaloneacademy.com
            </a>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
