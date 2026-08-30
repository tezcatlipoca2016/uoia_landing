import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
import {
  BookOpen, Trophy, GraduationCap, Home, Users, Star,
  ChevronRight, ChevronLeft, CheckCircle, Clock, Eye, PlusCircle, FileText, ExternalLink
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  approved: "bg-green-100 text-green-800 border-green-200",
  held: "bg-orange-100 text-orange-800 border-orange-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
  forwarded_to_parent: "bg-blue-100 text-blue-800 border-blue-200",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending Review",
  approved: "Approved",
  held: "On Hold",
  rejected: "Needs Revision",
  forwarded_to_parent: "Sent to Parent",
};

const SECTIONS = [
  { id: "sportsAndPractice", label: "Sports & Practice", icon: Trophy, color: "from-orange-500 to-red-500" },
  { id: "academics", label: "Academics", icon: GraduationCap, color: "from-blue-500 to-indigo-500" },
  { id: "homeDormLife", label: "Home / Dorm Life", icon: Home, color: "from-teal-500 to-emerald-500" },
  { id: "communityAndSocial", label: "Community & Social", icon: Users, color: "from-purple-500 to-pink-500" },
  { id: "overallReflection", label: "Overall Reflection", icon: Star, color: "from-amber-500 to-yellow-500" },
];

const SECTION_FIELDS: Record<string, { key: string; label: string; placeholder: string }[]> = {
  sportsAndPractice: [
    { key: "sport", label: "Sport / Activity", placeholder: "e.g. Soccer, Taekwondo, Swimming..." },
    { key: "schedule", label: "This Week's Training Schedule", placeholder: "Days and times you trained..." },
    { key: "performanceReflection", label: "Performance Reflection", placeholder: "How did you perform? What went well?" },
    { key: "coachFeedback", label: "Coach Feedback", placeholder: "What did your coach say this week?" },
    { key: "goals", label: "Goals for Next Week", placeholder: "What do you want to improve?" },
  ],
  academics: [
    { key: "classes", label: "Classes This Week", placeholder: "List the subjects you worked on..." },
    { key: "assignments", label: "Assignments Completed", placeholder: "What assignments did you finish?" },
    { key: "performance", label: "Academic Performance", placeholder: "How did you do on tests, quizzes, or projects?" },
    { key: "challenges", label: "Challenges Faced", placeholder: "What was difficult this week academically?" },
    { key: "improvements", label: "Areas to Improve", placeholder: "What will you focus on next week?" },
  ],
  homeDormLife: [
    { key: "livingSituation", label: "Living Situation Update", placeholder: "How is dorm/home life going?" },
    { key: "wellbeing", label: "Wellbeing & Mood", placeholder: "How are you feeling overall?" },
    { key: "nutrition", label: "Nutrition & Meals", placeholder: "Are you eating well? Any concerns?" },
    { key: "sleep", label: "Sleep Quality", placeholder: "How many hours? Any issues sleeping?" },
    { key: "roommates", label: "Roommate / Family Dynamics", placeholder: "How are things with roommates or family?" },
  ],
  communityAndSocial: [
    { key: "communityInteractions", label: "Community Interactions", placeholder: "Who did you connect with this week?" },
    { key: "culturalAdjustment", label: "Cultural Adjustment", placeholder: "Any cultural experiences or adjustments?" },
    { key: "friendships", label: "Friendships", placeholder: "How are your friendships developing?" },
    { key: "activities", label: "Social Activities", placeholder: "Events, outings, or group activities..." },
  ],
  overallReflection: [
    { key: "learnings", label: "Key Learnings This Week", placeholder: "What's the most important thing you learned?" },
    { key: "gratitude", label: "Gratitude", placeholder: "What are you grateful for this week?" },
    { key: "growthAreas", label: "Areas of Personal Growth", placeholder: "How did you grow as a person?" },
    { key: "nextWeekGoals", label: "Goals for Next Week", placeholder: "What do you want to accomplish next week?" },
  ],
};

type SectionData = Record<string, string>;
type FormData = {
  weekNumber: number;
  sportsAndPractice: SectionData;
  academics: SectionData;
  homeDormLife: SectionData;
  communityAndSocial: SectionData;
  overallReflection: SectionData;
};

function emptySection(sectionId: string): SectionData {
  return Object.fromEntries(SECTION_FIELDS[sectionId].map(f => [f.key, ""]));
}

export default function StudentJournal() {
  const { user, isAuthenticated, loading } = useAuth();
  const [location, setLocation] = useLocation();
  const [view, setView] = useState<"dashboard" | "new" | "submitted">(() =>
    location.endsWith("/new") ? "new" : "dashboard"
  );
  const [currentSection, setCurrentSection] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    weekNumber: 1,
    sportsAndPractice: emptySection("sportsAndPractice"),
    academics: emptySection("academics"),
    homeDormLife: emptySection("homeDormLife"),
    communityAndSocial: emptySection("communityAndSocial"),
    overallReflection: emptySection("overallReflection"),
  });

  const { data: journals, isLoading, refetch } = trpc.journal.myJournals.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const submitMutation = trpc.journal.submit.useMutation({
    onSuccess: () => {
      setView("submitted");
      refetch();
    },
    onError: (err) => {
      toast.error("Failed to submit journal: " + err.message);
    },
  });

  function updateField(sectionId: string, key: string, value: string) {
    setFormData(prev => ({
      ...prev,
      [sectionId]: { ...(prev[sectionId as keyof FormData] as SectionData), [key]: value },
    }));
  }

  function handleSubmit() {
    submitMutation.mutate({
      weekNumber: formData.weekNumber,
      schoolYear: "2026-2027",
      sportsAndPractice: formData.sportsAndPractice,
      academics: formData.academics,
      homeDormLife: formData.homeDormLife,
      communityAndSocial: formData.communityAndSocial,
      overallReflection: formData.overallReflection,
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col">
        <NavBar />
        <div className="flex-1 flex items-center justify-center">
          <Card className="bg-slate-900 border-slate-700 max-w-md w-full mx-4">
            <CardContent className="p-8 text-center">
              <BookOpen className="w-12 h-12 text-teal-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Student Journal Portal</h2>
              <p className="text-slate-400 mb-6">Please log in to access your weekly journal.</p>
              <Button asChild className="bg-teal-600 hover:bg-teal-700 text-white w-full">
                <a href="/api/oauth/login">Log In</a>
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const section = SECTIONS[currentSection];
  const SectionIcon = section.icon;
  const sectionFields = SECTION_FIELDS[section.id];
  const sectionData = formData[section.id as keyof FormData] as SectionData;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <NavBar />
      <main className="flex-1 pt-24 pb-16">
        <div className="container max-w-4xl">

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white">Weekly Journal</h1>
                <p className="text-slate-400 text-sm">Universal One International Academy · 2026–2027</p>
              </div>
            </div>
          </div>

          <Card className="mb-8 border-teal-400/30 bg-gradient-to-r from-teal-950 to-slate-900">
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold text-white">Team Budget &amp; Strategic Shopping Worksheet</h2>
                  <p className="mt-1 text-sm text-slate-300">Use the printable two-page guide to track the six-athlete $1,500 team card pool, grocery savings, outings, chores, and supervisor sign-off.</p>
                </div>
              </div>
              <a href="/manus-storage/team_budget_worksheet_669ef23d.pdf" target="_blank" rel="noopener noreferrer" className="shrink-0">
                <Button className="w-full gap-2 bg-teal-600 text-white hover:bg-teal-700 sm:w-auto">
                  Open Worksheet <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            </CardContent>
          </Card>

          {/* Dashboard View */}
          {view === "dashboard" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-white">My Journal Entries</h2>
                <Button
                  onClick={() => { setView("new"); setCurrentSection(0); setLocation("/student/journal/new"); }}
                  className="bg-teal-600 hover:bg-teal-700 text-white gap-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  New Entry
                </Button>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full" />
                </div>
              ) : !journals || journals.length === 0 ? (
                <Card className="bg-slate-900 border-slate-700">
                  <CardContent className="p-12 text-center">
                    <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-white mb-2">No journal entries yet</h3>
                    <p className="text-slate-400 mb-6">Submit your first weekly journal to get started.</p>
                    <Button
                      onClick={() => { setView("new"); setCurrentSection(0); setLocation("/student/journal/new"); }}
                      className="bg-teal-600 hover:bg-teal-700 text-white"
                    >
                      Submit Week 1 Journal
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {journals.map((journal) => (
                    <Link key={journal.id} href={`/student/journal/${journal.id}`}>
                      <Card className="bg-slate-900 border-slate-700 hover:border-teal-500 transition-colors cursor-pointer">
                        <CardContent className="p-5 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-xl flex items-center justify-center text-white font-black text-lg">
                              {journal.weekNumber}
                            </div>
                            <div>
                              <div className="font-bold text-white">Week {journal.weekNumber} · {journal.schoolYear}</div>
                              <div className="text-slate-400 text-sm flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(journal.submittedAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge className={`text-xs border ${STATUS_COLORS[journal.status] || "bg-slate-700 text-slate-300"}`}>
                              {STATUS_LABELS[journal.status] || journal.status}
                            </Badge>
                            <Eye className="w-4 h-4 text-slate-500" />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* New Entry Form */}
          {view === "new" && (
            <div>
              {/* Week Number */}
              <Card className="bg-slate-900 border-slate-700 mb-6">
                <CardContent className="p-5 flex items-center gap-4">
                  <Label className="text-slate-300 font-semibold whitespace-nowrap">Week Number:</Label>
                  <Input
                    type="number"
                    min={1}
                    max={52}
                    value={formData.weekNumber}
                    onChange={e => setFormData(prev => ({ ...prev, weekNumber: parseInt(e.target.value) || 1 }))}
                    className="bg-slate-800 border-slate-600 text-white w-24"
                  />
                  <span className="text-slate-400 text-sm">School Year 2026–2027</span>
                </CardContent>
              </Card>

              {/* Section Progress */}
              <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {SECTIONS.map((s, idx) => {
                  const Icon = s.icon;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setCurrentSection(idx)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                        idx === currentSection
                          ? "bg-teal-600 text-white"
                          : idx < currentSection
                          ? "bg-teal-900/50 text-teal-400 border border-teal-700"
                          : "bg-slate-800 text-slate-400 border border-slate-700"
                      }`}
                    >
                      {idx < currentSection ? (
                        <CheckCircle className="w-3.5 h-3.5 text-teal-400" />
                      ) : (
                        <Icon className="w-3.5 h-3.5" />
                      )}
                      {s.label}
                    </button>
                  );
                })}
              </div>

              {/* Current Section Form */}
              <Card className="bg-slate-900 border-slate-700 mb-6">
                <CardHeader className="pb-4">
                  <div className={`inline-flex items-center gap-2 w-fit px-4 py-2 rounded-xl bg-gradient-to-r ${section.color} text-white font-bold text-sm mb-2`}>
                    <SectionIcon className="w-4 h-4" />
                    Section {currentSection + 1} of {SECTIONS.length}: {section.label}
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  {sectionFields.map((field) => (
                    <div key={field.key}>
                      <Label className="text-slate-300 font-semibold mb-2 block">{field.label}</Label>
                      <Textarea
                        placeholder={field.placeholder}
                        value={sectionData[field.key] || ""}
                        onChange={e => updateField(section.id, field.key, e.target.value)}
                        className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 min-h-[80px] resize-none"
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={() => {
                    if (currentSection === 0) {
                      setView("dashboard");
                      setLocation("/student/journal");
                    }
                    else setCurrentSection(prev => prev - 1);
                  }}
                  className="border-slate-600 text-slate-300 hover:bg-slate-800 gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  {currentSection === 0 ? "Cancel" : "Previous"}
                </Button>

                {currentSection < SECTIONS.length - 1 ? (
                  <Button
                    onClick={() => setCurrentSection(prev => prev + 1)}
                    className="bg-teal-600 hover:bg-teal-700 text-white gap-2"
                  >
                    Next Section
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={submitMutation.isPending}
                    className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold gap-2"
                  >
                    {submitMutation.isPending ? (
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                    Submit Journal
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Submitted Confirmation */}
          {view === "submitted" && (
            <Card className="bg-slate-900 border-slate-700">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-black text-white mb-3">Journal Submitted!</h2>
                <p className="text-slate-400 mb-2 text-lg">Week {formData.weekNumber} · 2026–2027</p>
                <p className="text-slate-500 mb-8 max-w-md mx-auto">
                  Your journal has been submitted for review. Your advisor will review it and may share it with your parent or guardian.
                </p>
                <div className="flex gap-4 justify-center">
                  <Button
                    onClick={() => { setView("dashboard"); setLocation("/student/journal"); }}
                    className="bg-teal-600 hover:bg-teal-700 text-white"
                  >
                    View My Journals
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setFormData({
                        weekNumber: formData.weekNumber + 1,
                        sportsAndPractice: emptySection("sportsAndPractice"),
                        academics: emptySection("academics"),
                        homeDormLife: emptySection("homeDormLife"),
                        communityAndSocial: emptySection("communityAndSocial"),
                        overallReflection: emptySection("overallReflection"),
                      });
                      setCurrentSection(0);
                      setView("new");
                    }}
                    className="border-slate-600 text-slate-300 hover:bg-slate-800"
                  >
                    Submit Next Week
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
