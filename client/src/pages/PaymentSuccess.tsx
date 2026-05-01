import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight, Home, FileText } from "lucide-react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";

export default function PaymentSuccess() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const leadId = params.get("lead_id");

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
            <div className="w-24 h-24 bg-gradient-to-br from-teal-400 to-emerald-500 rounded-full flex items-center justify-center shadow-2xl">
              <CheckCircle className="w-14 h-14 text-white" />
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-4xl font-bold text-gray-900 mb-3"
          >
            Payment Confirmed!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-lg text-gray-600 mb-8"
          >
            Your enrollment deposit has been received. Welcome to the Universal One International Academy family!
          </motion.p>

          {/* Lead ID Card */}
          {leadId && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white border border-teal-200 rounded-2xl p-6 mb-8 shadow-lg"
            >
              <p className="text-sm text-gray-500 mb-1">Your Application Lead ID</p>
              <p className="text-3xl font-bold text-teal-600 tracking-widest font-mono">{leadId}</p>
              <p className="text-sm text-gray-500 mt-2">Save this ID to track your application status</p>
            </motion.div>
          )}

          {/* Next Steps */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white rounded-2xl p-6 mb-8 shadow-lg text-left"
          >
            <h2 className="text-lg font-bold text-gray-900 mb-4">What Happens Next?</h2>
            <div className="space-y-3">
              {[
                { step: "1", text: "Our admissions team will review your application within 48 hours." },
                { step: "2", text: "You will receive a confirmation email with your enrollment details." },
                { step: "3", text: "An admissions counselor will contact you to schedule your welcome call." },
                { step: "4", text: "You'll receive your official Student ID and program start details." },
              ].map((item) => (
                <div key={item.step} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                    {item.step}
                  </div>
                  <p className="text-gray-600 text-sm">{item.text}</p>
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
                  Track My Application
                </Button>
              </Link>
            )}
            <Link href="/">
              <Button variant="outline" className="gap-2 w-full sm:w-auto border-teal-300 text-teal-700 hover:bg-teal-50">
                <Home className="w-4 h-4" />
                Return Home
              </Button>
            </Link>
          </motion.div>

          {/* Contact Note */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-sm text-gray-400 mt-8"
          >
            Questions? Email us at{" "}
            <a href="mailto:info@universaloneacademy.com" className="text-teal-600 hover:underline">
              info@universaloneacademy.com
            </a>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
