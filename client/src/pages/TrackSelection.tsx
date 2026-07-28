import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { CheckCircle, ChevronRight, ChevronLeft, Users, Layers, Clock, FileText } from "lucide-react";
import { Link } from "wouter";

const TRACKS = [
  { id: "ai_lab", label: "🤖 Artificial Intelligence & Automation Lab", desc: "Prompt engineering, AI application building, AI art & workflows" },
  { id: "game_design", label: "🕹️ Game Design, Coding & World Building", desc: "Game logic, Python/Scratch, Minecraft architecture & coding" },
  { id: "digital_media", label: "🎥 Streaming, Digital Media & Content Creation", desc: "Video editing, channel strategy, podcasts & audio/music production" },
  { id: "polyglot", label: "🗣️ Polyglot Language Studio", desc: "Accelerated language acquisition & conversational fluency" },
  { id: "chess", label: "♟️ Tactical Chess & Strategic Thinking", desc: "Chess tactics, match analysis & competitive tournament prep" },
  { id: "athletics", label: "⚽ Athletic Development & High-Performance Conditioning", desc: "Speed, agility, endurance, and sport-specific training" },
  { id: "visual_arts", label: "🎨 Visual Arts & Creative STEAM Lab", desc: "3D modeling, graphic design, and hands-on maker projects" },
];

const GRADE_LEVELS = [
  "Primary / Elementary (Lower) — K–2",
  "Primary / Upper Elementary — Grades 3–5",
  "Middle School / Residency Junior — Grades 6–8",
  "High School / Athletic Residency — Grades 9–12",
];

const INTENSIVE_OPTIONS = [
  "Priority #1 Choice",
  "Priority #2 Choice",
  "Priority #3 Choice",
  "No preference (Assign based on lab/facility availability)",
];

type FormData = {
  studentName: string;
  gradeLevel: string;
  parentName: string;
  contactEmail: string;
  whatsapp: string;
  choice1: string;
  choice2: string;
  choice3: string;
  intensiveBlock: string;
  priorExperience: string;
  deviceConfirmed: boolean;
  parentSignature: string;
};

const EMPTY: FormData = {
  studentName: "",
  gradeLevel: "",
  parentName: "",
  contactEmail: "",
  whatsapp: "",
  choice1: "",
  choice2: "",
  choice3: "",
  intensiveBlock: "",
  priorExperience: "",
  deviceConfirmed: false,
  parentSignature: "",
};

const STEPS = [
  { id: 1, label: "Student & Parent", icon: Users },
  { id: 2, label: "Track Choices", icon: Layers },
  { id: 3, label: "Time Block", icon: Clock },
  { id: 4, label: "Confirm & Sign", icon: FileText },
];

function getTrackLabel(id: string) {
  return TRACKS.find(t => t.id === id)?.label ?? id;
}

export default function TrackSelection() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const submit = trpc.trackSelections.submit.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: (err) => toast.error(err.message || "Submission failed"),
  });

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: undefined }));
  }

  function validateStep(s: number): boolean {
    const errs: Partial<Record<keyof FormData, string>> = {};
    if (s === 1) {
      if (!form.studentName.trim()) errs.studentName = "Required";
      if (!form.gradeLevel) errs.gradeLevel = "Required";
      if (!form.parentName.trim()) errs.parentName = "Required";
      if (!form.contactEmail.trim() || !/\S+@\S+\.\S+/.test(form.contactEmail)) errs.contactEmail = "Valid email required";
    }
    if (s === 2) {
      if (!form.choice1) errs.choice1 = "Required";
      if (!form.choice2) errs.choice2 = "Required";
      if (!form.choice3) errs.choice3 = "Required";
      if (form.choice1 && form.choice2 && form.choice1 === form.choice2) errs.choice2 = "Must differ from 1st choice";
      if (form.choice1 && form.choice3 && form.choice1 === form.choice3) errs.choice3 = "Must differ from 1st choice";
      if (form.choice2 && form.choice3 && form.choice2 === form.choice3) errs.choice3 = "Must differ from 2nd choice";
    }
    if (s === 3) {
      if (!form.intensiveBlock) errs.intensiveBlock = "Required";
    }
    if (s === 4) {
      if (!form.deviceConfirmed) errs.deviceConfirmed = "Please confirm device availability";
      if (!form.parentSignature.trim()) errs.parentSignature = "Signature required";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function next() {
    if (validateStep(step)) setStep(s => s + 1);
  }
  function back() { setStep(s => s - 1); }

  function handleSubmit() {
    if (!validateStep(4)) return;
    submit.mutate({
      studentName: form.studentName,
      gradeLevel: form.gradeLevel,
      parentName: form.parentName,
      contactEmail: form.contactEmail,
      whatsapp: form.whatsapp || undefined,
      choice1: form.choice1,
      choice2: form.choice2,
      choice3: form.choice3,
      intensiveBlock: form.intensiveBlock,
      priorExperience: form.priorExperience || undefined,
      deviceConfirmed: form.deviceConfirmed,
      parentSignature: form.parentSignature,
    });
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 max-w-lg w-full text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-teal-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Selections Submitted!</h1>
          <p className="text-gray-600 mb-2 text-lg">
            Thank you, <span className="font-semibold text-teal-700">{form.parentName}</span>!
          </p>
          <p className="text-gray-500 mb-6">
            We have received <strong>{form.studentName}</strong>'s track preferences. Our team will review availability and confirm placement within 2–3 business days.
          </p>
          <div className="bg-teal-50 rounded-2xl p-5 mb-8 text-left space-y-2">
            <p className="text-sm font-semibold text-teal-800 mb-3">Your Selections Summary</p>
            <div className="flex items-start gap-2">
              <span className="bg-teal-600 text-white text-xs font-bold px-2 py-0.5 rounded-full mt-0.5">1st</span>
              <span className="text-sm text-gray-700">{getTrackLabel(form.choice1)}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="bg-purple-600 text-white text-xs font-bold px-2 py-0.5 rounded-full mt-0.5">2nd</span>
              <span className="text-sm text-gray-700">{getTrackLabel(form.choice2)}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full mt-0.5">3rd</span>
              <span className="text-sm text-gray-700">{getTrackLabel(form.choice3)}</span>
            </div>
            <div className="flex items-start gap-2 mt-2">
              <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full mt-0.5">2hr</span>
              <span className="text-sm text-gray-700">Intensive: {form.intensiveBlock}</span>
            </div>
          </div>
          <Link href="/">
            <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-xl py-3">
              Return to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-5 flex items-center gap-4">
          <Link href="/">
            <img src="/logo.png" alt="UOIA" className="h-10 w-auto" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-tight">Universal One International Academy</h1>
            <p className="text-sm text-teal-600 font-medium">2026 STEAM Afternoon Track Selection</p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Intro Banner */}
        <div className="bg-gradient-to-r from-teal-600 to-purple-600 rounded-2xl p-6 mb-8 text-white">
          <p className="font-semibold text-lg mb-1">Welcome, Students & Parents! 👋</p>
          <p className="text-teal-100 text-sm leading-relaxed">
            Please review this year's afternoon STEAM & Elective tracks <strong>together</strong> and select your <strong>Top 3 preferences</strong>. Students will be placed into two 1-hour sessions and one 2-hour intensive deep-dive session each week.
          </p>
          <p className="text-teal-200 text-xs mt-2">⏱ Estimated time: 3–5 minutes</p>
        </div>

        {/* Step Progress */}
        <div className="flex items-center justify-between mb-8 relative">
          <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 -z-0" />
          <div
            className="absolute top-5 left-0 h-0.5 bg-teal-500 transition-all duration-500 -z-0"
            style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
          />
          {STEPS.map(s => {
            const Icon = s.icon;
            const done = step > s.id;
            const active = step === s.id;
            return (
              <div key={s.id} className="flex flex-col items-center gap-2 z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  done ? "bg-teal-600 border-teal-600 text-white" :
                  active ? "bg-white border-teal-600 text-teal-600 shadow-lg" :
                  "bg-white border-gray-300 text-gray-400"
                }`}>
                  {done ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                </div>
                <span className={`text-xs font-medium hidden sm:block ${active ? "text-teal-700" : done ? "text-teal-500" : "text-gray-400"}`}>
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl shadow-lg p-8">

          {/* ── Step 1: Student & Parent Details ── */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Student & Parent Details</h2>
                <p className="text-gray-500 text-sm">Section 1 of 4 — Basic information about the student and parent/guardian.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <Label htmlFor="studentName" className="text-sm font-semibold text-gray-700">Student Full Name <span className="text-red-500">*</span></Label>
                  <Input
                    id="studentName"
                    value={form.studentName}
                    onChange={e => set("studentName", e.target.value)}
                    placeholder="e.g. Sofia Martinez"
                    className={`mt-1 rounded-xl ${errors.studentName ? "border-red-400" : ""}`}
                  />
                  {errors.studentName && <p className="text-red-500 text-xs mt-1">{errors.studentName}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Label className="text-sm font-semibold text-gray-700">Grade / Academic Level <span className="text-red-500">*</span></Label>
                  <Select value={form.gradeLevel} onValueChange={v => set("gradeLevel", v)}>
                    <SelectTrigger className={`mt-1 rounded-xl ${errors.gradeLevel ? "border-red-400" : ""}`}>
                      <SelectValue placeholder="Select grade level…" />
                    </SelectTrigger>
                    <SelectContent>
                      {GRADE_LEVELS.map(g => (
                        <SelectItem key={g} value={g}>{g}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.gradeLevel && <p className="text-red-500 text-xs mt-1">{errors.gradeLevel}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="parentName" className="text-sm font-semibold text-gray-700">Parent / Guardian Full Name <span className="text-red-500">*</span></Label>
                  <Input
                    id="parentName"
                    value={form.parentName}
                    onChange={e => set("parentName", e.target.value)}
                    placeholder="e.g. Carlos Martinez"
                    className={`mt-1 rounded-xl ${errors.parentName ? "border-red-400" : ""}`}
                  />
                  {errors.parentName && <p className="text-red-500 text-xs mt-1">{errors.parentName}</p>}
                </div>
                <div>
                  <Label htmlFor="contactEmail" className="text-sm font-semibold text-gray-700">Parent Email <span className="text-red-500">*</span></Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={form.contactEmail}
                    onChange={e => set("contactEmail", e.target.value)}
                    placeholder="parent@email.com"
                    className={`mt-1 rounded-xl ${errors.contactEmail ? "border-red-400" : ""}`}
                  />
                  {errors.contactEmail && <p className="text-red-500 text-xs mt-1">{errors.contactEmail}</p>}
                </div>
                <div>
                  <Label htmlFor="whatsapp" className="text-sm font-semibold text-gray-700">WhatsApp Number <span className="text-gray-400 font-normal">(optional)</span></Label>
                  <Input
                    id="whatsapp"
                    value={form.whatsapp}
                    onChange={e => set("whatsapp", e.target.value)}
                    placeholder="+52 999 123 4567"
                    className="mt-1 rounded-xl"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── Step 2: Track Choices ── */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Afternoon Track Selections</h2>
                <p className="text-gray-500 text-sm">Section 2 of 4 — Choose your Top 3 tracks. Each choice must be different.</p>
              </div>

              {/* Track reference cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                {TRACKS.map(t => (
                  <div key={t.id} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="font-semibold text-sm text-gray-800">{t.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{t.desc}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4 pt-2">
                {(["choice1", "choice2", "choice3"] as const).map((key, idx) => {
                  const colors = ["teal", "purple", "blue"];
                  const labels = ["1st Priority Track", "2nd Priority Track", "3rd Priority Track"];
                  const colorClasses: Record<string, string> = {
                    teal: "bg-teal-600",
                    purple: "bg-purple-600",
                    blue: "bg-blue-600",
                  };
                  const usedChoices = [form.choice1, form.choice2, form.choice3].filter((_, i) => i !== idx);
                  return (
                    <div key={key}>
                      <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <span className={`${colorClasses[colors[idx]]} text-white text-xs font-bold px-2 py-0.5 rounded-full`}>
                          Choice {idx + 1}
                        </span>
                        {labels[idx]} <span className="text-red-500">*</span>
                      </Label>
                      <Select value={form[key]} onValueChange={v => set(key, v)}>
                        <SelectTrigger className={`mt-1 rounded-xl ${errors[key] ? "border-red-400" : ""}`}>
                          <SelectValue placeholder={`Select your ${labels[idx].toLowerCase()}…`} />
                        </SelectTrigger>
                        <SelectContent>
                          {TRACKS.map(t => (
                            <SelectItem
                              key={t.id}
                              value={t.id}
                              disabled={usedChoices.includes(t.id)}
                            >
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors[key] && <p className="text-red-500 text-xs mt-1">{errors[key]}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Step 3: Time Block Preference ── */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Time Block Preference</h2>
                <p className="text-gray-500 text-sm">Section 3 of 4 — Choose which track you'd like as your 2-hour intensive deep-dive session.</p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                <p className="text-sm font-semibold text-amber-800 mb-2">📅 Weekly Schedule Format</p>
                <p className="text-sm text-amber-700">
                  Students attend <strong>two 1-hour sessions</strong> and <strong>one 2-hour intensive block</strong> each week. The intensive block gives deeper, project-based time in your top track.
                </p>
              </div>

              {/* Show their choices as a summary */}
              {(form.choice1 || form.choice2 || form.choice3) && (
                <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Your Selected Tracks</p>
                  {[form.choice1, form.choice2, form.choice3].filter(Boolean).map((id, i) => (
                    <div key={id} className="flex items-center gap-2">
                      <span className={`text-white text-xs font-bold px-2 py-0.5 rounded-full ${["bg-teal-600", "bg-purple-600", "bg-blue-600"][i]}`}>
                        {i + 1}
                      </span>
                      <span className="text-sm text-gray-700">{getTrackLabel(id)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Which track should be your 2-Hour Intensive Block? <span className="text-red-500">*</span>
                </Label>
                <p className="text-xs text-gray-500 mt-1 mb-3">Your remaining two selections will be 1-hour sessions.</p>
                <div className="space-y-3">
                  {INTENSIVE_OPTIONS.map(opt => (
                    <label
                      key={opt}
                      className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        form.intensiveBlock === opt
                          ? "border-teal-500 bg-teal-50"
                          : "border-gray-200 hover:border-teal-300 hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="intensiveBlock"
                        value={opt}
                        checked={form.intensiveBlock === opt}
                        onChange={() => set("intensiveBlock", opt)}
                        className="accent-teal-600"
                      />
                      <span className="text-sm font-medium text-gray-800">{opt}</span>
                    </label>
                  ))}
                </div>
                {errors.intensiveBlock && <p className="text-red-500 text-xs mt-2">{errors.intensiveBlock}</p>}
              </div>
            </div>
          )}

          {/* ── Step 4: Experience & Confirmation ── */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Experience & Confirmation</h2>
                <p className="text-gray-500 text-sm">Section 4 of 4 — Final notes and parent signature.</p>
              </div>

              {/* Summary Review */}
              <div className="bg-gradient-to-br from-teal-50 to-purple-50 rounded-2xl p-5 border border-teal-100">
                <p className="text-sm font-bold text-gray-700 mb-3">📋 Review Your Selections</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-gray-500">Student</p>
                    <p className="font-semibold text-gray-800">{form.studentName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Grade</p>
                    <p className="font-semibold text-gray-800">{form.gradeLevel.split(" — ")[0]}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">1st Choice</p>
                    <p className="font-semibold text-gray-800 text-xs">{getTrackLabel(form.choice1)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">2nd Choice</p>
                    <p className="font-semibold text-gray-800 text-xs">{getTrackLabel(form.choice2)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">3rd Choice</p>
                    <p className="font-semibold text-gray-800 text-xs">{getTrackLabel(form.choice3)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Intensive Block</p>
                    <p className="font-semibold text-gray-800 text-xs">{form.intensiveBlock}</p>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="priorExperience" className="text-sm font-semibold text-gray-700">
                  Previous Experience / Student Skill Level <span className="text-gray-400 font-normal">(optional)</span>
                </Label>
                <p className="text-xs text-gray-500 mt-1 mb-2">Has the student taken any of these tracks previously at Universal One or independently?</p>
                <Textarea
                  id="priorExperience"
                  value={form.priorExperience}
                  onChange={e => set("priorExperience", e.target.value)}
                  placeholder="e.g. Sofia completed a beginner Python course last year and has been using Scratch since age 8…"
                  className="rounded-xl resize-none"
                  rows={3}
                />
              </div>

              <div>
                <div className={`flex items-start gap-3 p-4 rounded-xl border-2 ${errors.deviceConfirmed ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"}`}>
                  <Checkbox
                    id="deviceConfirmed"
                    checked={form.deviceConfirmed}
                    onCheckedChange={v => set("deviceConfirmed", !!v)}
                    className="mt-0.5"
                  />
                  <label htmlFor="deviceConfirmed" className="text-sm text-gray-700 cursor-pointer leading-relaxed">
                    <span className="font-semibold">Hardware / Device Confirmation</span> — I confirm that my child will have their required program laptop/device fully charged for afternoon lab blocks. <span className="text-red-500">*</span>
                  </label>
                </div>
                {errors.deviceConfirmed && <p className="text-red-500 text-xs mt-1">{errors.deviceConfirmed}</p>}
              </div>

              <div>
                <Label htmlFor="parentSignature" className="text-sm font-semibold text-gray-700">
                  Parent / Guardian Electronic Signature <span className="text-red-500">*</span>
                </Label>
                <p className="text-xs text-gray-500 mt-1 mb-2">Please type your full name to confirm and authorize these track selections.</p>
                <Input
                  id="parentSignature"
                  value={form.parentSignature}
                  onChange={e => set("parentSignature", e.target.value)}
                  placeholder="Type your full legal name…"
                  className={`rounded-xl ${errors.parentSignature ? "border-red-400" : ""}`}
                />
                {errors.parentSignature && <p className="text-red-500 text-xs mt-1">{errors.parentSignature}</p>}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
            <Button
              variant="outline"
              onClick={back}
              disabled={step === 1}
              className="rounded-xl px-6 gap-2"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </Button>
            <span className="text-sm text-gray-400">Step {step} of {STEPS.length}</span>
            {step < 4 ? (
              <Button
                onClick={next}
                className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl px-6 gap-2"
              >
                Continue <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={submit.isPending}
                className="bg-gradient-to-r from-teal-600 to-purple-600 hover:from-teal-700 hover:to-purple-700 text-white rounded-xl px-8 gap-2"
              >
                {submit.isPending ? "Submitting…" : "Submit Selections ✓"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
