import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useParams } from "wouter";
import { ArrowLeft, Trophy, GraduationCap, Home, Users, Star, Clock, CheckCircle, AlertCircle, MessageSquare } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  approved: "bg-green-100 text-green-800 border-green-200",
  held: "bg-orange-100 text-orange-800 border-orange-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
  forwarded_to_parent: "bg-blue-100 text-blue-800 border-blue-200",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending Review",
  approved: "Approved ✓",
  held: "On Hold",
  rejected: "Needs Revision",
  forwarded_to_parent: "Sent to Parent ✓",
};

const SECTIONS = [
  { id: "sportsAndPractice", label: "Sports & Practice", icon: Trophy, gradient: "from-orange-500 to-red-500" },
  { id: "academics", label: "Academics", icon: GraduationCap, gradient: "from-blue-500 to-indigo-500" },
  { id: "homeDormLife", label: "Home / Dorm Life", icon: Home, gradient: "from-teal-500 to-emerald-500" },
  { id: "communityAndSocial", label: "Community & Social", icon: Users, gradient: "from-purple-500 to-pink-500" },
  { id: "overallReflection", label: "Overall Reflection", icon: Star, gradient: "from-amber-500 to-yellow-500" },
];

const FIELD_LABELS: Record<string, Record<string, string>> = {
  sportsAndPractice: { sport: "Sport / Activity", schedule: "Training Schedule", performanceReflection: "Performance Reflection", coachFeedback: "Coach Feedback", goals: "Goals for Next Week" },
  academics: { classes: "Classes This Week", assignments: "Assignments Completed", performance: "Academic Performance", challenges: "Challenges Faced", improvements: "Areas to Improve" },
  homeDormLife: { livingSituation: "Living Situation", wellbeing: "Wellbeing & Mood", nutrition: "Nutrition & Meals", sleep: "Sleep Quality", roommates: "Roommate / Family Dynamics" },
  communityAndSocial: { communityInteractions: "Community Interactions", culturalAdjustment: "Cultural Adjustment", friendships: "Friendships", activities: "Social Activities" },
  overallReflection: { learnings: "Key Learnings", gratitude: "Gratitude", growthAreas: "Areas of Personal Growth", nextWeekGoals: "Goals for Next Week" },
};

export default function JournalEntry() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, loading } = useAuth();

  const { data, isLoading } = trpc.journal.getMyEntry.useQuery(
    { id: parseInt(id || "0") },
    { enabled: isAuthenticated && !!id }
  );

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col">
        <NavBar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Journal entry not found</h2>
            <Link href="/student/journal">
              <Button className="bg-teal-600 hover:bg-teal-700 text-white mt-4">Back to Journals</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const { journal, review } = data;

  function parseSection(raw: string | null): Record<string, string> {
    if (!raw) return {};
    try { return JSON.parse(raw); } catch { return {}; }
  }

  const sectionData: Record<string, Record<string, string>> = {
    sportsAndPractice: parseSection(journal.sportsAndPractice),
    academics: parseSection(journal.academics),
    homeDormLife: parseSection(journal.homeDormLife),
    communityAndSocial: parseSection(journal.communityAndSocial),
    overallReflection: parseSection(journal.overallReflection),
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <NavBar />
      <main className="flex-1 pt-24 pb-16">
        <div className="container max-w-4xl">

          {/* Back + Header */}
          <div className="mb-8">
            <Link href="/student/journal">
              <button className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-4 text-sm">
                <ArrowLeft className="w-4 h-4" />
                Back to My Journals
              </button>
            </Link>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black text-white">Week {journal.weekNumber} Journal</h1>
                <p className="text-slate-400 mt-1 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Submitted {new Date(journal.submittedAt).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                  · School Year {journal.schoolYear}
                </p>
              </div>
              <Badge className={`text-sm border px-3 py-1 ${STATUS_COLORS[journal.status] || "bg-slate-700 text-slate-300"}`}>
                {STATUS_LABELS[journal.status] || journal.status}
              </Badge>
            </div>
          </div>

          {/* Review Note (if any) */}
          {review && (
            <Card className={`mb-6 border ${review.decision === "approved" ? "bg-green-950/30 border-green-700" : review.decision === "held" ? "bg-orange-950/30 border-orange-700" : "bg-red-950/30 border-red-700"}`}>
              <CardContent className="p-5 flex items-start gap-3">
                {review.decision === "approved" ? (
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <MessageSquare className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold text-white text-sm mb-1">
                    {review.decision === "approved" ? "Your journal has been approved" :
                     review.decision === "held" ? "Your journal is on hold" :
                     "Your journal needs revision"}
                  </div>
                  {review.internalNotes && (
                    <p className="text-slate-300 text-sm">{review.internalNotes}</p>
                  )}
                  {review.forwardedToParent && (
                    <p className="text-blue-300 text-sm mt-1">✓ This entry was shared with your parent/guardian.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Five Sections */}
          <div className="space-y-6">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              const data = sectionData[section.id];
              const fields = FIELD_LABELS[section.id];
              const hasContent = Object.values(data).some(v => v && v.trim());

              return (
                <Card key={section.id} className="bg-slate-900 border-slate-700">
                  <CardHeader className="pb-3">
                    <div className={`inline-flex items-center gap-2 w-fit px-4 py-2 rounded-xl bg-gradient-to-r ${section.gradient} text-white font-bold text-sm`}>
                      <Icon className="w-4 h-4" />
                      {section.label}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {!hasContent ? (
                      <p className="text-slate-500 italic text-sm">No content submitted for this section.</p>
                    ) : (
                      <div className="space-y-4">
                        {Object.entries(fields).map(([key, label]) => {
                          const value = data[key];
                          if (!value || !value.trim()) return null;
                          return (
                            <div key={key}>
                              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</div>
                              <p className="text-slate-200 leading-relaxed">{value}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
