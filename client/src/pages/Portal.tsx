import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Search, Award, CheckCircle, Clock, ArrowRight, Globe, Trophy, ExternalLink, BookOpen, FileText } from "lucide-react";

const STATUS_STEPS = [
  { key: "prospective", label: "Inquiry Received", icon: "📬", desc: "Your application has been received by our admissions team." },
  { key: "under_review", label: "Under Review", icon: "🔍", desc: "Our admissions committee is reviewing your application." },
  { key: "interview_scheduled", label: "Interview", icon: "🎙️", desc: "An interview has been scheduled with our admissions advisor." },
  { key: "scholarship_review", label: "Scholarship Review", icon: "🏆", desc: "Your application is being reviewed for scholarship opportunities." },
  { key: "accepted", label: "Accepted", icon: "✅", desc: "Congratulations! Your scholar has been accepted to Universal One." },
  { key: "enrolled", label: "Enrolled", icon: "🎓", desc: "Welcome to the Universal One family! Enrollment is complete." },
];

const STATUS_ORDER = STATUS_STEPS.map(s => s.key);

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$", EUR: "€", GBP: "£", MXN: "MX$",
};

export default function Portal() {
  const [leadId, setLeadId] = useState("");
  const [email, setEmail] = useState("");
  const [searched, setSearched] = useState(false);
  const [lookupKey, setLookupKey] = useState<{ leadId?: string; email?: string } | null>(null);

  const { data, isLoading, error } = trpc.portal.lookup.useQuery(
    { leadId: lookupKey?.leadId || undefined, email: lookupKey?.email || undefined },
    { enabled: !!lookupKey }
  );

  const canSearch = leadId.trim().length > 0 || email.trim().length > 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSearch) return;
    setLookupKey({
      leadId: leadId.trim() ? leadId.trim().toUpperCase() : undefined,
      email: email.trim() ? email.trim().toLowerCase() : undefined,
    });
    setSearched(true);
  };

  const currentStepIndex = data ? STATUS_ORDER.indexOf(data.status) : -1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-teal-900 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/80 border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <a href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center font-black text-white text-sm">U</div>
          <span className="text-white font-bold">Universal One Academy</span>
        </a>
        <a href="/apply">
          <Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-white">Apply Now</Button>
        </a>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-16">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded-full px-4 py-2 text-sm font-semibold mb-6">
            <Globe className="w-4 h-4" /> Family Admissions Portal
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-white mb-4">
            Track Your <span className="bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">Application</span>
          </h1>
          <p className="text-white/60 text-lg max-w-xl mx-auto">
            Enter your Lead ID <strong className="text-white/80">or</strong> your email address — either one is enough to find your application.
          </p>
        </motion.div>

        {/* Search Form */}
        <Card className="bg-white/5 border-white/10 mb-8">
          <CardContent className="p-6">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-white/70 text-sm mb-2 block">Lead ID <span className="text-white/40 font-normal">(optional)</span></Label>
                  <Input
                    value={leadId}
                    onChange={e => setLeadId(e.target.value.toUpperCase())}
                    placeholder="e.g. ABC123XYZ456"
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30 font-mono tracking-wider"
                    maxLength={20}
                  />
                  <p className="text-white/30 text-xs mt-1">Provided in your confirmation email</p>
                </div>
                <div>
                  <Label className="text-white/70 text-sm mb-2 block">Parent Email Address <span className="text-white/40 font-normal">(optional)</span></Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                  />
                  <p className="text-white/30 text-xs mt-1">Use either field — you only need one</p>
                </div>
              </div>
              <Button
                type="submit"
                disabled={isLoading || !canSearch}
                className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold py-3"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2"><span className="animate-spin">⏳</span> Looking up...</span>
                ) : (
                  <span className="flex items-center gap-2"><Search className="w-4 h-4" /> Check Application Status</span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        {searched && !isLoading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {error || !data ? (
              <Card className="bg-red-500/10 border-red-500/20">
                <CardContent className="p-8 text-center">
                  <div className="text-5xl mb-4">🔍</div>
                  <h3 className="text-white font-bold text-xl mb-2">Application Not Found</h3>
                  <p className="text-white/60">
                    We could not find an application matching that Lead ID and email. Please double-check your details or{" "}
                    <a href="/apply" className="text-teal-400 underline">submit a new application</a>.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-6">
                {data.status === "enrolled" && (
                  <aside className="h-fit bg-white/5 border border-white/10 rounded-2xl p-4 lg:sticky lg:top-6" aria-label="Student portal navigation">
                    <div className="text-white font-bold text-sm mb-3">Student services</div>
                    <nav className="space-y-2">
                      <a href="#application-status" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white transition-colors">
                        <Search className="w-4 h-4 text-teal-300" /> Application status
                      </a>
                      <a href="/student/journal" className="flex items-center gap-2 rounded-lg bg-teal-500/15 border border-teal-400/25 px-3 py-2 text-sm font-semibold text-teal-200 hover:bg-teal-500/25 transition-colors">
                        <BookOpen className="w-4 h-4" /> Weekly Journal
                      </a>
                      <a href="#team-budget-worksheet" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white transition-colors">
                        <FileText className="w-4 h-4 text-teal-300" /> Team Budget
                      </a>
                    </nav>
                  </aside>
                )}

                <div className="space-y-6">
                {data.status === "enrolled" && (
                  <Card id="team-budget-worksheet" className="border-teal-400/30 bg-gradient-to-r from-teal-900/60 to-slate-900">
                    <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-white">Team Budget &amp; Strategic Shopping Worksheet</h3>
                          <p className="mt-1 text-sm text-white/60">Printable planning guide for the six-athlete team card pool, strategic shopping, outings, chores, and dorm supervisor sign-off.</p>
                        </div>
                      </div>
                      <a href="/manus-storage/team_budget_worksheet_669ef23d.pdf" target="_blank" rel="noopener noreferrer" className="shrink-0">
                        <Button className="w-full gap-2 bg-teal-600 text-white hover:bg-teal-700 sm:w-auto">
                          Open Worksheet <ExternalLink className="h-4 w-4" />
                        </Button>
                      </a>
                    </CardContent>
                  </Card>
                )}
                {/* Status Card */}
                <Card id="application-status" className="bg-white/5 border-white/10">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-white text-2xl">{data.studentFirstName} {data.studentLastName}</CardTitle>
                        <p className="text-white/50 text-sm mt-1">Lead ID: <span className="font-mono text-teal-400">{data.leadId}</span></p>
                        {data.studentId && (
                          <p className="text-white/50 text-sm">Student ID: <span className="font-mono text-amber-400">{data.studentId}</span></p>
                        )}
                      </div>
                      <Badge className="bg-teal-600/20 text-teal-300 border-teal-500/30 text-sm px-3 py-1">
                        {STATUS_STEPS.find(s => s.key === data.status)?.label ?? data.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Progress Steps */}
                    <div className="space-y-3 mb-6">
                      {STATUS_STEPS.filter(s => !["declined", "withdrawn"].includes(s.key)).map((step, idx) => {
                        const isCompleted = idx < currentStepIndex;
                        const isCurrent = idx === currentStepIndex;
                        const isPending = idx > currentStepIndex;
                        return (
                          <div
                            key={step.key}
                            className={`flex items-start gap-4 p-4 rounded-xl transition-all ${
                              isCurrent ? "bg-teal-600/20 border-2 border-teal-500/50" :
                              isCompleted ? "bg-emerald-600/10 border border-emerald-500/20" :
                              "bg-white/3 border border-white/5 opacity-40"
                            }`}
                          >
                            <span className="text-2xl flex-shrink-0">{step.icon}</span>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className={`font-bold ${isCurrent ? "text-teal-300" : isCompleted ? "text-emerald-400" : "text-white/50"}`}>
                                  {step.label}
                                </span>
                                {isCurrent && <Badge className="bg-teal-500/20 text-teal-300 border-teal-500/30 text-xs">Current</Badge>}
                                {isCompleted && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                              </div>
                              {(isCurrent || isCompleted) && (
                                <p className="text-white/50 text-sm mt-1">{step.desc}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Scholarship Award */}
                    {data.scholarshipName && (
                      <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/30 rounded-2xl p-6 mb-4">
                        <div className="flex items-center gap-3 mb-4">
                          <Award className="w-6 h-6 text-amber-400" />
                          <h3 className="text-amber-300 font-black text-lg">Scholarship Award</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Award Name</div>
                            <div className="text-white font-bold">{data.scholarshipName}</div>
                          </div>
                          <div>
                            <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Award Percentage</div>
                            <div className="text-amber-400 font-black text-2xl">{data.scholarshipPercent}%</div>
                          </div>
                          <div>
                            <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Scholarship Amount</div>
                            <div className="text-emerald-400 font-bold text-lg">{parseFloat(data.scholarshipAmount ?? "0").toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Your Investment</div>
                            <div className="text-white font-bold text-lg">{parseFloat(data.familyInvestment ?? "0").toLocaleString()}</div>
                          </div>
                          {data.startDate && (
                            <div>
                              <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Start Date</div>
                              <div className="text-white font-semibold">{data.startDate}</div>
                            </div>
                          )}
                          {data.residentialPlacement && (
                            <div>
                              <div className="text-white/40 text-xs uppercase tracking-wider mb-1">Campus Placement</div>
                              <div className="text-white font-semibold">{data.residentialPlacement}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Next Steps */}
                    <div className="bg-white/5 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="w-4 h-4 text-teal-400" />
                        <span className="text-white/70 text-sm font-semibold">What Happens Next</span>
                      </div>
                      <p className="text-white/50 text-sm">
                        {data.status === "prospective" && "Our Admissions Advisor will contact you within 24 hours to schedule your interview."}
                        {data.status === "under_review" && "Your application is being reviewed. You will hear from us within 48 hours."}
                        {data.status === "interview_scheduled" && "Please check your email for interview details. Prepare to discuss your scholar's goals and interests."}
                        {data.status === "scholarship_review" && "Our scholarship committee is reviewing your application. A decision will be communicated shortly."}
                        {data.status === "accepted" && "Congratulations! Please check your email for your official Acceptance Package, Scholarship Award Letter, and enrollment instructions."}
                        {data.status === "enrolled" && "Welcome to Universal One! Your Admissions Advisor will be in touch with orientation details and next steps."}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Residency Sports VIP CTA */}
                <Card className="bg-gradient-to-r from-amber-900/40 to-orange-900/30 border-amber-500/30">
                  <CardContent className="p-6 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center shrink-0">
                        <Trophy className="w-6 h-6 text-amber-400" />
                      </div>
                      <div>
                        <div className="text-white font-bold mb-1">Residency Sports VIP</div>
                        <div className="text-white/50 text-sm">Elite sports residency &amp; recruitment platform — explore athletic opportunities.</div>
                      </div>
                    </div>
                    <a href="https://residencysports.vip/" target="_blank" rel="noopener noreferrer" className="shrink-0">
                      <Button className="bg-amber-600 hover:bg-amber-500 text-white gap-2 whitespace-nowrap">
                        Visit Site <ExternalLink className="w-4 h-4" />
                      </Button>
                    </a>
                  </CardContent>
                </Card>

                {/* Contact CTA */}
                <Card className="bg-white/5 border-white/10">
                  <CardContent className="p-6 flex items-center justify-between">
                    <div>
                      <div className="text-white font-bold mb-1">Have questions?</div>
                      <div className="text-white/50 text-sm">Our Admissions team is here to help.</div>
                    </div>
                    <a href="mailto:admissions@universaloneacademy.com">
                      <Button className="bg-teal-600 hover:bg-teal-700 text-white">
                        Contact Us <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </a>
                  </CardContent>
                </Card>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Not searched yet - info cards */}
        {!searched && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
              {[
                { icon: "📬", title: "Submit Application", desc: "Complete the Student Interest Form to begin your admissions journey.", link: "/apply", cta: "Apply Now", external: false },
                { icon: "🔍", title: "Track Status", desc: "Use your Lead ID and email to check where you are in the process.", link: "#", cta: "Enter Above", external: false },
                { icon: "🏆", title: "Scholarship Awards", desc: "Every accepted student receives a named scholarship recognition award.", link: "/apply", cta: "Learn More", external: false },
              ].map(card => (
                <div key={card.title} className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
                  <div className="text-4xl mb-3">{card.icon}</div>
                  <div className="text-white font-bold mb-2">{card.title}</div>
                  <div className="text-white/50 text-sm mb-4">{card.desc}</div>
                  <a href={card.link}>
                    <Button size="sm" variant="outline" className="border-white/20 text-white/70 hover:text-white bg-transparent text-xs">
                      {card.cta}
                    </Button>
                  </a>
                </div>
              ))}
            </div>

            {/* Residency Sports VIP Banner */}
            <div className="mt-6 bg-gradient-to-r from-amber-900/40 to-orange-900/30 border border-amber-500/30 rounded-2xl p-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <div className="text-white font-bold text-lg">Residency Sports VIP</div>
                  <div className="text-white/50 text-sm">Explore elite sports residency programs and athletic recruitment opportunities.</div>
                </div>
              </div>
              <a href="https://residencysports.vip/" target="_blank" rel="noopener noreferrer" className="shrink-0">
                <Button className="bg-amber-600 hover:bg-amber-500 text-white gap-2">
                  <Trophy className="w-4 h-4" /> Visit Site <ExternalLink className="w-4 h-4" />
                </Button>
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
