import { useState, useCallback } from "react";
import { RichTextEditor } from "@/components/RichTextEditor";
import BulkParentEmailPanel from "@/components/BulkParentEmailPanel";
import EnrollmentReviewPanel from "@/components/EnrollmentReviewPanel";
import SchoolInboxPanel from "@/components/SchoolInboxPanel";
import { EmailAttachmentPicker, type EmailAttachment } from "@/components/EmailAttachmentPicker";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Users, TrendingUp, Award, DollarSign, Search, ChevronRight, X, CheckCircle, Globe, Edit, FileText, Bell, Printer, Archive, Trash2, ArchiveRestore, AlertTriangle, UserCog, LogOut, Plus, ToggleLeft, ToggleRight, KeyRound, ShieldCheck, BookOpen, Mail, Eye, Send, ChevronDown, ChevronUp, Paperclip } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getLoginUrl } from "@/const";
import { useLanguage } from "@/contexts/LanguageContext";
import "./AdminDashboard.css";

const STATUS_COLORS: Record<string, string> = {
  prospective: "bg-blue-100 text-blue-700",
  under_review: "bg-yellow-100 text-yellow-700",
  interview_scheduled: "bg-purple-100 text-purple-700",
  scholarship_review: "bg-orange-100 text-orange-700",
  accepted: "bg-green-100 text-green-700",
  enrolled: "bg-teal-100 text-teal-700",
  declined: "bg-red-100 text-red-700",
  withdrawn: "bg-gray-100 text-gray-700",
};

const STATUS_LABELS: Record<string, string> = {
  prospective: "Prospective",
  under_review: "Under Review",
  interview_scheduled: "Interview Scheduled",
  scholarship_review: "Scholarship Review",
  accepted: "Accepted",
  enrolled: "Enrolled",
  declined: "Declined",
  withdrawn: "Withdrawn",
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$", EUR: "€", GBP: "£", MXN: "MX$",
};

type TabType = "pipeline" | "programs" | "scholarships" | "journals" | "staff" | "staffApps" | "googleAdmins" | "emailTemplates" | "bulkEmail" | "inbox" | "trackSelections" | "visitRequests";

export default function AdminDashboard() {
  const { language, t } = useLanguage();
  const { user, loading } = useAuth();
  // Staff session (separate from Manus OAuth)
  const { data: staffSession } = trpc.staffAuth.me.useQuery(undefined, { retry: false, staleTime: 60_000 });
  const logoutStaffMutation = trpc.staffAuth.logout.useMutation({
    onSuccess: () => { window.location.href = "/admin/login"; },
  });
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    const requestedTab = new URLSearchParams(window.location.search).get("tab");
    if (requestedTab === "inbox") return "inbox";
    return requestedTab === "parent-email" ? "bulkEmail" : "pipeline";
  });
  const [journalStatusFilter, setJournalStatusFilter] = useState("");
  const [selectedJournalId, setSelectedJournalId] = useState<number | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewParentEmail, setReviewParentEmail] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showScholarshipModal, setShowScholarshipModal] = useState(false);
  const [scholarshipForm, setScholarshipForm] = useState({
    scholarshipName: "", scholarshipPercent: 0, customAmount: "",
    startDate: "", residentialPlacement: "", adminNotes: "",
  });
  const [editingProgram, setEditingProgram] = useState<{ id: number; baseTuition: string } | null>(null);
  const [showAwardLetter, setShowAwardLetter] = useState(false);
  const [showNotifyModal, setShowNotifyModal] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState("");
  const [awardLetterId, setAwardLetterId] = useState<number | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmArchiveId, setConfirmArchiveId] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: stats } = trpc.admissions.stats.useQuery();
  const { data: applications, isLoading } = trpc.admissions.list.useQuery({ status: (statusFilter && statusFilter !== "all") ? statusFilter : undefined, search: search || undefined, showArchived });

  const archiveMutation = trpc.admissions.archive.useMutation({
    onSuccess: () => { utils.admissions.list.invalidate(); utils.admissions.stats.invalidate(); setSelectedId(null); setConfirmArchiveId(null); toast.success("Application archived"); },
    onError: () => toast.error("Failed to archive application"),
  });

  const unarchiveMutation = trpc.admissions.unarchive.useMutation({
    onSuccess: () => { utils.admissions.list.invalidate(); utils.admissions.get.invalidate(); toast.success("Application restored from archive"); },
    onError: () => toast.error("Failed to restore application"),
  });

  const deleteMutation = trpc.admissions.delete.useMutation({
    onSuccess: () => { utils.admissions.list.invalidate(); utils.admissions.stats.invalidate(); setSelectedId(null); setConfirmDeleteId(null); toast.success("Application deleted"); },
    onError: () => toast.error("Failed to delete application"),
  });
  const { data: detail } = trpc.admissions.get.useQuery({ id: selectedId! }, { enabled: !!selectedId });
  const { data: programs } = trpc.programs.list.useQuery();
  const { data: scholarshipTypes } = trpc.scholarships.list.useQuery();

  const updateStatus = trpc.admissions.updateStatus.useMutation({
    onSuccess: () => { utils.admissions.list.invalidate(); utils.admissions.get.invalidate(); utils.admissions.stats.invalidate(); toast.success("Status updated"); },
    onError: () => toast.error("Failed to update status"),
  });

  const assignScholarship = trpc.admissions.assignScholarship.useMutation({
    onSuccess: (data) => {
      utils.admissions.list.invalidate(); utils.admissions.get.invalidate();
      setShowScholarshipModal(false);
      toast.success(`Scholarship assigned! Student ID: ${data.studentId}`);
    },
    onError: () => toast.error("Failed to assign scholarship"),
  });

  const { data: awardLetter } = trpc.admissions.generateAwardLetter.useQuery(
    { id: awardLetterId! },
    { enabled: !!awardLetterId && showAwardLetter }
  );

  const notifyFamily = trpc.admissions.notifyFamily.useMutation({
    onSuccess: () => {
      utils.admissions.get.invalidate();
      setShowNotifyModal(false);
      setNotifyMessage("");
      toast.success("Family notification logged successfully");
    },
    onError: () => toast.error("Failed to send notification"),
  });

  const updateProgram = trpc.programs.update.useMutation({
    onSuccess: () => { utils.programs.list.invalidate(); setEditingProgram(null); toast.success("Program pricing updated"); },
    onError: () => toast.error("Failed to update program"),
  });

  // Determine who is logged in: prefer staff session, fall back to Manus OAuth admin
  const isStaffSession = !!staffSession;
  const isManusAdmin = !loading && !!user && user.role === "admin";
  const hasAccess = isStaffSession || isManusAdmin;
  const currentRole = staffSession?.role ?? (isManusAdmin ? "admin" : null);
  const currentName = staffSession?.name ?? user?.name ?? "";
  const statusLabel = (status: string) => t(`crm.status.${status}`);
  const tabLabel = (tab: TabType) => t(`crm.tab.${tab}`);

  if (loading && !staffSession) return <div className="admin-dashboard min-h-screen flex items-center justify-center"><div className="text-slate-700 text-xl animate-pulse">{t("crm.loading")}</div></div>;
  if (!hasAccess) return (
    <div className="admin-dashboard min-h-screen flex items-center justify-center p-6">
      <Card className="border-slate-200 bg-white text-center p-8 max-w-md shadow-xl">
        <div className="text-5xl mb-4">🔐</div>
        <h2 className="text-slate-900 text-2xl font-bold mb-4">{t("crm.accessRequired")}</h2>
        <p className="text-slate-600 mb-6">{t("crm.accessBody")}</p>
        <Button onClick={() => window.location.href = "/admin/login"} className="bg-teal-600 hover:bg-teal-700 text-white">{t("crm.signIn")}</Button>
      </Card>
    </div>
  );

  return (
    <div className="admin-dashboard min-h-screen">
      {/* Header */}
      <div className="bg-slate-800 border-b border-white/10 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center font-black text-white">U</div>
          <div>
            <div className="font-black text-lg">Universal One</div>
            <div className="text-white/50 text-xs">{t("crm.engine")}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {(currentRole === "admin" || currentRole === "admissions") && (
            <Button
              size="sm"
              onClick={() => {
                setActiveTab("bulkEmail");
                window.history.replaceState({}, "", "/admin?tab=parent-email");
              }}
              className="bg-teal-500 text-white hover:bg-teal-400 gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" /> Email parents
            </Button>
          )}
          {(currentRole === "admin" || currentRole === "admissions") && (
            <Button size="sm" variant="outline" className="gap-1.5 border-teal-300 bg-white text-teal-700" onClick={() => {
              setActiveTab("inbox");
              window.history.replaceState({}, "", "/admin?tab=inbox");
            }}><Mail className="w-3.5 h-3.5" />{language === "es" ? "Bandeja del colegio" : "School Inbox"}</Button>
          )}
          <Badge className={`border ${currentRole === "admin" ? "bg-teal-600/20 text-teal-300 border-teal-500/30" : currentRole === "admissions" ? "bg-purple-600/20 text-purple-300 border-purple-500/30" : "bg-blue-600/20 text-blue-300 border-blue-500/30"}`}>
            {currentRole === "admin" ? t("crm.role.admin") : currentRole === "admissions" ? t("crm.role.admissions") : t("crm.role.teacher")}
          </Badge>
          <span className="text-white/60 text-sm">{currentName}</span>
          <Button variant="outline" size="sm" onClick={() => window.location.href = "/"} className="border-white/20 text-white/70 hover:text-white bg-transparent">← {t("crm.site")}</Button>
          {isStaffSession && (
            <Button variant="outline" size="sm" onClick={() => logoutStaffMutation.mutate()} className="border-red-500/30 text-red-400 hover:text-red-300 hover:border-red-400 bg-transparent gap-1.5">
              <LogOut className="w-3.5 h-3.5" /> {t("crm.signOut")}
            </Button>
          )}
        </div>
      </div>

      <div className="px-6 pt-6">
        <Card className="border-teal-400/30 bg-gradient-to-r from-teal-950 to-slate-800">
          <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-white">Team Budget &amp; Strategic Shopping Worksheet</h2>
                <p className="mt-1 max-w-3xl text-sm text-white/60">Printable two-page operational worksheet for six-athlete $1,500 card-pool tracking, strategic grocery and outing logs, chores, savings review, and required supervisor sign-off.</p>
              </div>
            </div>
            <a href="/manus-storage/team_budget_worksheet_669ef23d.pdf" target="_blank" rel="noopener noreferrer" className="shrink-0">
              <Button className="w-full gap-2 bg-teal-600 text-white hover:bg-teal-700 md:w-auto">
                <FileText className="h-4 w-4" /> Open Worksheet PDF
              </Button>
            </a>
          </CardContent>
        </Card>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-6">
        {[
          { label: t("crm.metric.totalApplications"), value: stats?.total ?? 0, icon: Users, color: "from-blue-500 to-blue-600" },
          { label: t("crm.metric.newThisWeek"), value: stats?.recentCount ?? 0, icon: TrendingUp, color: "from-teal-500 to-emerald-600" },
          { label: t("crm.metric.acceptedEnrolled"), value: (stats?.byStatus?.["accepted"] ?? 0) + (stats?.byStatus?.["enrolled"] ?? 0), icon: Award, color: "from-green-500 to-green-600" },
          { label: t("crm.metric.revenueEnrolled"), value: `$${(stats?.totalRevenue ?? 0).toLocaleString(language === "es" ? "es-MX" : "en-US")}`, icon: DollarSign, color: "from-amber-500 to-orange-600" },
        ].map(stat => (
          <Card key={stat.label} className="bg-white/5 border-white/10">
            <CardContent className="p-5">
              <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <div className="text-3xl font-black text-white">{stat.value}</div>
              <div className="text-white/50 text-sm">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="px-6 mb-6">
        <div className="flex gap-2 bg-white/5 rounded-xl p-1 w-fit flex-wrap">
          {(currentRole === "admin" ? ["pipeline", "inbox", "bulkEmail", "programs", "scholarships", "journals", "staff", "staffApps", "googleAdmins", "emailTemplates", "trackSelections", "visitRequests"] : currentRole === "admissions" ? ["pipeline", "inbox", "bulkEmail", "trackSelections", "visitRequests", "staffApps"] : ["journals"]).map(tab => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab as TabType);
                window.history.replaceState({}, "", tab === "bulkEmail" ? "/admin?tab=parent-email" : tab === "inbox" ? "/admin?tab=inbox" : "/admin");
              }}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all capitalize ${activeTab === tab ? "bg-teal-600 text-white" : "text-white/50 hover:text-white"}`}
            >
              {tab === "journals" ? `📓 ${tabLabel(tab as TabType)}`
                : tab === "staff" ? `👥 ${tabLabel(tab as TabType)}`
                : tab === "staffApps" ? `💼 ${tabLabel(tab as TabType)}`
                : tab === "googleAdmins" ? `🔑 ${tabLabel(tab as TabType)}`
                : tab === "emailTemplates" ? `✉️ ${tabLabel(tab as TabType)}`
                : tab === "bulkEmail" ? "✉️ Parent email"
                : tab === "inbox" ? (language === "es" ? "Bandeja del colegio" : "School Inbox")
                : tab === "visitRequests" ? `🗓️ ${tabLabel(tab as TabType)}`
                : tab === "trackSelections" ? `📋 ${tabLabel(tab as TabType)}`
                : tabLabel(tab as TabType)}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "pipeline" && (
        <div className="px-6 pb-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Applications List */}
          <div className="lg:col-span-2">
            {/* Filters */}
            <div className="flex gap-3 mb-4 flex-wrap">
              <div className="relative flex-1 min-w-[160px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t("crm.search")} className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-white/30" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-36 bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder={t("crm.filter.all")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("crm.filter.all")}</SelectItem>
                  {Object.entries(STATUS_LABELS).map(([k]) => <SelectItem key={k} value={k}>{statusLabel(k)}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowArchived(v => !v)}
                className={`border-white/20 text-xs font-semibold gap-1.5 ${
                  showArchived ? "bg-amber-500/20 border-amber-500/40 text-amber-300" : "bg-transparent text-white/50 hover:text-white"
                }`}
              >
                <Archive className="w-3.5 h-3.5" />
                {showArchived ? t("crm.hideArchived") : t("crm.showArchived")}
              </Button>
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {isLoading && <div className="text-white/50 text-center py-8">{t("crm.loadingApplications")}</div>}
              {!isLoading && applications?.length === 0 && (
                <div className="text-center py-12 text-white/40">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <div>{t("crm.noApplications")}</div>
                  <div className="text-sm mt-1">{t("crm.noApplicationsBody")}</div>
                </div>
              )}
              {applications?.map(app => (
                <motion.div
                  key={app.id}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => setSelectedId(app.id)}
                  className={`cursor-pointer rounded-xl p-4 border transition-all ${selectedId === app.id ? "bg-teal-600/20 border-teal-500/50" : "bg-white/5 border-white/10 hover:border-white/20"}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-bold text-white">{app.studentFirstName} {app.studentLastName}</div>
                      <div className="text-white/50 text-xs">{app.parentEmail}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/30 mt-1" />
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={`text-xs ${STATUS_COLORS[app.status]}`}>{statusLabel(app.status)}</Badge>
                    <span className="text-white/40 text-xs">#{app.leadId}</span>
                    {app.country && <span className="text-white/40 text-xs">🌍 {app.country}</span>}
                    {app.isArchived && <Badge className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30">🗃️ {t("crm.archived")}</Badge>}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-3">
            {!selectedId ? (
              <div className="h-full flex items-center justify-center text-white/30 flex-col gap-3">
                <Users className="w-16 h-16 opacity-20" />
                <div className="text-lg">{t("crm.selectApplication")}</div>
              </div>
            ) : detail ? (
              <Card className="bg-white/5 border-white/10">
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-white text-xl">{detail.application.studentFirstName} {detail.application.studentLastName}</CardTitle>
                    <div className="text-white/50 text-sm mt-1">{t("crm.leadId")}: <span className="font-mono text-teal-400">{detail.application.leadId}</span></div>
                    {detail.application.studentId && (
                      <div className="text-white/50 text-sm">Student ID: <span className="font-mono text-amber-400">{detail.application.studentId}</span></div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                    {detail.application.isReturning && (
                      <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-2 py-1">↩ Returning Family</Badge>
                    )}
                  <Badge className={`${STATUS_COLORS[detail.application.status]} text-sm px-3 py-1`}>{statusLabel(detail.application.status)}</Badge>
                    {detail.application.isArchived ? (
                      <Button
                        size="sm" variant="outline"
                        onClick={() => unarchiveMutation.mutate({ id: detail.application.id })}
                        className="border-amber-500/40 text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 gap-1.5 text-xs"
                        title="Restore from archive"
                      >
                        <ArchiveRestore className="w-3.5 h-3.5" /> Restore
                      </Button>
                    ) : (
                      <Button
                        size="sm" variant="outline"
                        onClick={() => setConfirmArchiveId(detail.application.id)}
                        className="border-white/20 text-white/50 bg-transparent hover:bg-amber-500/10 hover:text-amber-300 hover:border-amber-500/40 gap-1.5 text-xs"
                        title="Archive this application"
                      >
                        <Archive className="w-3.5 h-3.5" /> Archive
                      </Button>
                    )}
                    <Button
                      size="sm" variant="outline"
                      onClick={() => setConfirmDeleteId(detail.application.id)}
                      className="border-white/20 text-white/50 bg-transparent hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/40 gap-1.5 text-xs"
                      title="Delete this application"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {(currentRole === "admin" || currentRole === "admissions") && (
                    <EnrollmentReviewPanel key={detail.application.id} applicationId={detail.application.id} isSpanish={language === "es"} />
                  )}
                  {/* Contact Info */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {[
                      { label: t("crm.parent"), value: detail.application.parentName },
                      { label: t("crm.email"), value: detail.application.parentEmail },
                      { label: t("crm.phone"), value: detail.application.parentPhone || "—" },
                      { label: t("crm.country"), value: detail.application.country || "—" },
                      { label: t("crm.age"), value: detail.application.studentAge ? `${detail.application.studentAge} ${language === "es" ? "años" : "years"}` : "—" },
                      { label: t("crm.interest"), value: detail.application.academicInterest || "—" },
                      { label: t("crm.entryPoint"), value: detail.application.inquiryType || detail.application.entryPoint || "—" },
                      { label: language === "es" ? "Referido por" : "Referred by", value: detail.application.referralName || "—" },
                      { label: t("crm.applied"), value: new Date(detail.application.createdAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US") },
                    ].map(item => (
                      <div key={item.label}>
                        <div className="text-white/40 text-xs uppercase tracking-wider">{item.label}</div>
                        <div className="text-white font-medium">{item.value}</div>
                      </div>
                    ))}
                  </div>

                  {detail.application.message && (
                    <div className="bg-white/5 rounded-xl p-4">
                      <div className="text-white/40 text-xs uppercase tracking-wider mb-2">{t("crm.message")}</div>
                      <p className="text-white/80 text-sm leading-relaxed">{detail.application.message}</p>
                    </div>
                  )}

                  {(detail.application.utmSource || detail.application.utmMedium || detail.application.utmCampaign) && (
                    <div className="rounded-xl border border-teal-400/20 bg-teal-500/10 p-4">
                      <div className="mb-2 text-xs uppercase tracking-wider text-teal-300">Campaign attribution</div>
                      <div className="grid gap-2 text-sm sm:grid-cols-3">
                        <div><span className="block text-xs text-white/40">Source</span><span className="text-white/80">{detail.application.utmSource || "—"}</span></div>
                        <div><span className="block text-xs text-white/40">Medium</span><span className="text-white/80">{detail.application.utmMedium || "—"}</span></div>
                        <div><span className="block text-xs text-white/40">Campaign</span><span className="text-white/80">{detail.application.utmCampaign || "—"}</span></div>
                      </div>
                    </div>
                  )}

                  {/* Returning Student Tuition History */}
                  {detail.application.isReturning && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-emerald-400 text-lg">↩</span>
                        <span className="text-emerald-300 font-bold">Returning Family — Tuition History</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        {detail.application.existingStudentId && (
                          <div className="col-span-2"><div className="text-white/40 text-xs">Existing Student ID</div><div className="text-white font-mono font-bold">{detail.application.existingStudentId}</div></div>
                        )}
                        {detail.application.enrollmentYear && (
                          <div><div className="text-white/40 text-xs">First Enrolled</div><div className="text-white font-bold">{detail.application.enrollmentYear}</div></div>
                        )}
                        {detail.application.yearsEnrolled && (
                          <div><div className="text-white/40 text-xs">Years with Academy</div><div className="text-white font-bold">{detail.application.yearsEnrolled} {detail.application.yearsEnrolled === 1 ? "year" : "years"}</div></div>
                        )}
                        {detail.application.currentTuition && (
                          <div><div className="text-white/40 text-xs">Current Tuition</div><div className="text-white font-bold">{detail.application.tuitionCurrency || ""} {parseFloat(detail.application.currentTuition).toLocaleString()}</div></div>
                        )}
                        {detail.application.nextYearTuition && (
                          <div><div className="text-white/40 text-xs">Next Year (+6%)</div><div className="text-emerald-400 font-black">{detail.application.tuitionCurrency || ""} {parseFloat(detail.application.nextYearTuition).toLocaleString()}</div></div>
                        )}
                      </div>

                      {/* Multi-student list */}
                      {detail.application.returningStudents && (() => {
                        try {
                          const students = JSON.parse(detail.application.returningStudents) as Array<{ name: string; previousTuition: string; nextTuition: string; currency: string }>;
                          if (!students.length) return null;
                          return (
                            <div className="mt-4">
                              <div className="text-white/40 text-xs uppercase tracking-wider mb-2">Additional Students</div>
                              <div className="space-y-2">
                                {students.map((s, i) => (
                                  <div key={i} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2 text-sm">
                                    <span className="text-white font-medium">{s.name || `Student ${i + 1}`}</span>
                                    <div className="flex items-center gap-3 text-xs">
                                      <span className="text-white/50">{s.currency} {parseFloat(s.previousTuition || "0").toLocaleString()} <span className="text-white/30">→</span></span>
                                      <span className="text-teal-300 font-bold">{s.currency} {parseFloat(s.nextTuition || "0").toLocaleString()} <span className="text-teal-500/50 font-normal">(+6%)</span></span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        } catch { return null; }
                      })()}

                      {/* Uploaded documents */}
                      {detail.application.returningDocumentKeys && (() => {
                        try {
                          const docs = JSON.parse(detail.application.returningDocumentKeys) as Array<{ key: string; url: string; label: string }>;
                          if (!docs.length) return null;
                          return (
                            <div className="mt-4">
                              <div className="text-white/40 text-xs uppercase tracking-wider mb-2">Uploaded Documents</div>
                              <div className="space-y-2">
                                {docs.map((doc, i) => (
                                  <a key={i} href={doc.url} target="_blank" rel="noopener noreferrer"
                                    className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-sm transition-colors">
                                    <span className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded">{doc.label}</span>
                                    <span className="text-white/70 truncate flex-1">{doc.key.split("/").pop()}</span>
                                    <span className="text-white/30 text-xs shrink-0">↗ View</span>
                                  </a>
                                ))}
                              </div>
                            </div>
                          );
                        } catch { return null; }
                      })()}

                      {/* Scholarship attendance compliance */}
                      {detail.application.scholarshipAttendanceViolation !== null && detail.application.scholarshipAttendanceViolation !== undefined && (
                        <div className={`mt-4 rounded-xl p-3 border ${
                          detail.application.scholarshipAttendanceViolation
                            ? "bg-amber-500/10 border-amber-500/30"
                            : "bg-emerald-500/10 border-emerald-500/20"
                        }`}>
                          <div className="text-xs font-bold mb-1 flex items-center gap-2">
                            {detail.application.scholarshipAttendanceViolation
                              ? <><span className="text-amber-400">⚠️</span><span className="text-amber-300">Attendance Concern Disclosed</span></>
                              : <><span className="text-emerald-400">✓</span><span className="text-emerald-300">Attendance Confirmed Consistent</span></>
                            }
                          </div>
                          {detail.application.scholarshipAttendanceViolation && detail.application.attendanceViolationDetails && (
                            <p className="text-white/60 text-xs leading-relaxed mt-1">{detail.application.attendanceViolationDetails}</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Scholarship Info — intentional duplicate anchor removed */}
                  {false && null}

                  {/* Scholarship request — submitted family financial-consideration details */}
                  {detail.application.scholarshipRequest && (
                    <section className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                      <div className="flex items-start gap-3 mb-4">
                        <div className="w-9 h-9 rounded-lg bg-amber-400/15 flex items-center justify-center shrink-0">
                          <Award className="w-5 h-5 text-amber-300" />
                        </div>
                        <div>
                          <h3 className="text-amber-200 font-bold">Scholarship / Beca Requested</h3>
                          <p className="text-white/60 text-xs leading-relaxed mt-0.5">Family-submitted information for the Admissions Committee's individual review. An application does not guarantee an award.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        {detail.application.monthlyBudget && (
                          <div className="bg-black/10 rounded-lg p-3">
                            <div className="text-white/40 text-xs uppercase tracking-wider">Monthly Budget</div>
                            <div className="text-white font-semibold mt-1">{detail.application.monthlyBudget}</div>
                          </div>
                        )}
                        {detail.application.gradesDescription && (
                          <div className="bg-black/10 rounded-lg p-3">
                            <div className="text-white/40 text-xs uppercase tracking-wider">Academic Record</div>
                            <div className="text-white font-semibold mt-1 whitespace-pre-wrap">{detail.application.gradesDescription}</div>
                          </div>
                        )}
                        {detail.application.extracurriculars && (
                          <div className="bg-black/10 rounded-lg p-3 sm:col-span-2">
                            <div className="text-white/40 text-xs uppercase tracking-wider">Activities &amp; Achievements</div>
                            <div className="text-white font-semibold mt-1 whitespace-pre-wrap">{detail.application.extracurriculars}</div>
                          </div>
                        )}
                        {detail.application.scholarshipEssay && (
                          <div className="bg-black/10 rounded-lg p-3 sm:col-span-2">
                            <div className="text-white/40 text-xs uppercase tracking-wider">Family Statement</div>
                            <p className="text-white/80 text-sm leading-relaxed mt-1 whitespace-pre-wrap">{detail.application.scholarshipEssay}</p>
                          </div>
                        )}
                      </div>
                    </section>
                  )}

                  {/* Scholarship Info */}
                  {detail.application.scholarshipName && (
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Award className="w-5 h-5 text-amber-400" />
                        <span className="text-amber-300 font-bold">Scholarship Assigned</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div><div className="text-white/40 text-xs">Award Name</div><div className="text-white font-bold">{detail.application.scholarshipName}</div></div>
                        <div><div className="text-white/40 text-xs">Percentage</div><div className="text-amber-400 font-black text-lg">{detail.application.scholarshipPercent}%</div></div>
                        <div><div className="text-white/40 text-xs">Award Amount</div><div className="text-green-400 font-bold">{parseFloat(detail.application.scholarshipAmount || "0").toLocaleString()}</div></div>
                        <div><div className="text-white/40 text-xs">Family Investment</div><div className="text-white font-bold">{parseFloat(detail.application.familyInvestment || "0").toLocaleString()}</div></div>
                        {detail.application.startDate && <div><div className="text-white/40 text-xs">Start Date</div><div className="text-white">{detail.application.startDate}</div></div>}
                        {detail.application.residentialPlacement && <div><div className="text-white/40 text-xs">Placement</div><div className="text-white">{detail.application.residentialPlacement}</div></div>}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="space-y-3">
                    <div className="text-white/40 text-xs uppercase tracking-wider">Update Status</div>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(STATUS_LABELS).map(([k, v]) => (
                        <Button
                          key={k}
                          size="sm"
                          variant="outline"
                          disabled={detail.application.status === k || updateStatus.isPending}
                          onClick={() => updateStatus.mutate({ id: detail.application.id, status: k as any })}
                          className={`border-white/20 text-white/70 hover:text-white bg-transparent text-xs ${detail.application.status === k ? "opacity-30" : ""}`}
                        >
                          {v}
                        </Button>
                      ))}
                    </div>

                    <Button
                      onClick={() => setShowScholarshipModal(true)}
                      className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold"
                    >
                      <Award className="w-4 h-4 mr-2" /> Assign Scholarship & Accept
                    </Button>

                    {(detail.application.status === "accepted" || detail.application.status === "enrolled") && (
                      <Button
                        onClick={() => { setAwardLetterId(detail.application.id); setShowAwardLetter(true); }}
                        className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold"
                      >
                        <FileText className="w-4 h-4 mr-2" /> Generate Award Letter
                      </Button>
                    )}

                    <Button
                      onClick={() => setShowNotifyModal(true)}
                      variant="outline"
                      className="w-full border-white/20 text-white/70 hover:text-white bg-transparent font-bold"
                    >
                      <Bell className="w-4 h-4 mr-2" /> Log Family Notification
                    </Button>
                  </div>

                  {/* Reply Email */}
                  <ReplyEmailPanel
                    toEmail={detail.application.parentEmail}
                    toName={detail.application.parentName || undefined}
                    applicationId={detail.application.id}
                    placeholders={{
                      name: `${detail.application.studentFirstName} ${detail.application.studentLastName}`,
                      email: detail.application.parentEmail,
                      leadId: detail.application.leadId ?? "",
                    }}
                  />

                  {/* Activity Log */}
                  {detail.logs.length > 0 && (
                    <div>
                      <div className="text-white/40 text-xs uppercase tracking-wider mb-3">Activity Log</div>
                      <div className="space-y-2">
                        {detail.logs.map(log => (
                          <div key={log.id} className="bg-white/5 rounded-lg p-3 text-sm">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-white/80 font-medium">{log.action}</span>
                              <span className="text-white/30 text-xs">{new Date(log.createdAt).toLocaleString()}</span>
                            </div>
                            {log.note && <div className="text-white/50 text-xs">{log.note}</div>}
                            {log.performedBy && <div className="text-teal-400/60 text-xs">by {log.performedBy}</div>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      )}

      {activeTab === "programs" && (
        <div className="px-6 pb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {programs?.map(prog => (
              <Card key={prog.id} className="bg-white/5 border-white/10">
                <CardContent className="p-6">
                  <div className="text-4xl mb-3">
                    {prog.location === "merida" ? "🇲🇽" : prog.location === "usa_residency" ? "🇺🇸" : prog.location === "uk_residency" ? "🇬🇧" : "🇦🇹"}
                  </div>
                  <h3 className="text-white font-bold mb-1">{prog.name}</h3>
                  <p className="text-white/50 text-xs mb-4">{prog.description}</p>
                  {editingProgram?.id === prog.id ? (
                    <div className="space-y-3">
                      <div>
                        <Label className="text-white/60 text-xs mb-1 block">{t("crm.baseTuition")} ({prog.currency})</Label>
                        <Input
                          type="number"
                          value={editingProgram.baseTuition}
                          onChange={e => setEditingProgram(p => p ? { ...p, baseTuition: e.target.value } : null)}
                          className="bg-white/10 border-white/20 text-white"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => updateProgram.mutate({ id: prog.id, baseTuition: parseFloat(editingProgram.baseTuition) })} className="bg-teal-600 hover:bg-teal-700 text-white flex-1">{t("crm.save")}</Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingProgram(null)} className="border-white/20 text-white/70 bg-transparent">{t("crm.cancel")}</Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="text-3xl font-black text-teal-400 mb-1">
                        {CURRENCY_SYMBOLS[prog.currency]}{parseFloat(prog.baseTuition).toLocaleString()}
                      </div>
                      <div className="text-white/40 text-xs mb-4">{prog.currency} · Base tuition</div>
                      <Button size="sm" variant="outline" onClick={() => setEditingProgram({ id: prog.id, baseTuition: prog.baseTuition })} className="border-white/20 text-white/70 hover:text-white bg-transparent w-full">
                        <Edit className="w-3 h-3 mr-1" /> Edit Pricing
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === "scholarships" && (
        <div className="px-6 pb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scholarshipTypes?.map(s => (
              <Card key={s.id} className="bg-white/5 border-white/10">
                <CardContent className="p-6">
                  <Award className="w-8 h-8 text-amber-400 mb-3" />
                  <h3 className="text-white font-bold text-lg mb-2">{s.name}</h3>
                  <p className="text-white/50 text-sm mb-4">{s.description}</p>
                  <div className="bg-amber-500/10 rounded-xl p-3 text-center">
                    <div className="text-amber-300 font-black text-2xl">
                      {parseFloat(s.percentMin) === 0 && parseFloat(s.percentMax) === 0 ? "0%" : `${s.percentMin}% – ${s.percentMax}%`}
                    </div>
                    <div className="text-white/40 text-xs">{t("crm.awardRange")}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === "journals" && (
        <JournalReviewPanel
          statusFilter={journalStatusFilter}
          setStatusFilter={setJournalStatusFilter}
          selectedId={selectedJournalId}
          setSelectedId={setSelectedJournalId}
          reviewNotes={reviewNotes}
          setReviewNotes={setReviewNotes}
          reviewParentEmail={reviewParentEmail}
          setReviewParentEmail={setReviewParentEmail}
        />
      )}

      {activeTab === "staff" && currentRole === "admin" && (
        <StaffManagementPanel />
      )}

      {activeTab === "staffApps" && currentRole === "admin" && (
        <StaffApplicationsPanel />
      )}
      {activeTab === "googleAdmins" && currentRole === "admin" && (
        <GoogleAdminsPanel />
      )}
      {activeTab === "emailTemplates" && currentRole === "admin" && (
        <EmailTemplatesPanel />
      )}
      {activeTab === "bulkEmail" && (currentRole === "admin" || currentRole === "admissions") && (
        <BulkParentEmailPanel />
      )}
      {activeTab === "inbox" && (currentRole === "admin" || currentRole === "admissions") && (
        <SchoolInboxPanel
          onCompose={() => { setActiveTab("bulkEmail"); window.history.replaceState({}, "", "/admin?tab=parent-email"); }}
          onOpenApplicant={id => { setSelectedId(id); setActiveTab("pipeline"); window.history.replaceState({}, "", "/admin"); }}
        />
      )}
      {activeTab === "trackSelections" && (currentRole === "admin" || currentRole === "admissions") && (
        <TrackSelectionsPanel />
      )}
      {activeTab === "visitRequests" && (currentRole === "admin" || currentRole === "admissions") && (
        <TourRequestsPanel />
      )}

      {/* Scholarship Assignment Modal */}
      {showScholarshipModal && detail && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-slate-800 border border-white/20 rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white text-xl font-black">{t("crm.assignTitle")}</h2>
              <button onClick={() => setShowScholarshipModal(false)} className="text-white/40 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <div className="bg-teal-600/10 border border-teal-500/20 rounded-xl p-4 mb-6">
              <div className="text-teal-300 font-bold">{detail.application.studentFirstName} {detail.application.studentLastName}</div>
              <div className="text-white/50 text-sm">Lead #{detail.application.leadId}</div>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-white/80 text-sm mb-1 block">{t("crm.scholarshipName")} *</Label>
                <Select onValueChange={v => setScholarshipForm(f => ({ ...f, scholarshipName: v }))}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white">
                    <SelectValue placeholder={t("crm.selectScholarship")} />
                  </SelectTrigger>
                  <SelectContent>
                    {scholarshipTypes?.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}
                    <SelectItem value="Custom Award">{t("crm.customAward")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-white/80 text-sm mb-1 block">{t("crm.scholarshipPercentage")}</Label>
                <Input
                  type="number" min={0} max={100}
                  value={scholarshipForm.scholarshipPercent}
                  onChange={e => setScholarshipForm(f => ({ ...f, scholarshipPercent: parseFloat(e.target.value) || 0 }))}
                  className="bg-white/10 border-white/20 text-white"
                />
                <div className="text-white/40 text-xs mt-1">Common tiers: 10%, 20%, 25%, 30%, 40%, 50%</div>
              </div>

              <div>
                <Label className="text-white/80 text-sm mb-1 block">{t("crm.customAmount")}</Label>
                <Input
                  type="number"
                  value={scholarshipForm.customAmount}
                  onChange={e => setScholarshipForm(f => ({ ...f, customAmount: e.target.value }))}
                  placeholder={t("crm.customAmountPlaceholder")}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-white/80 text-sm mb-1 block">{t("crm.startDate")}</Label>
                  <Input
                    type="date"
                    value={scholarshipForm.startDate}
                    onChange={e => setScholarshipForm(f => ({ ...f, startDate: e.target.value }))}
                    className="bg-white/10 border-white/20 text-white"
                  />
                </div>
                <div>
                  <Label className="text-white/80 text-sm mb-1 block">{t("crm.residentialPlacement")}</Label>
                  <Input
                    value={scholarshipForm.residentialPlacement}
                    onChange={e => setScholarshipForm(f => ({ ...f, residentialPlacement: e.target.value }))}
                    placeholder="e.g. Mérida Campus"
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                  />
                </div>
              </div>

              <div>
                <Label className="text-white/80 text-sm mb-1 block">{t("crm.adminNotes")}</Label>
                <Textarea
                  value={scholarshipForm.adminNotes}
                  onChange={e => setScholarshipForm(f => ({ ...f, adminNotes: e.target.value }))}
                  placeholder={t("crm.adminNotesPlaceholder")}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  onClick={() => assignScholarship.mutate({
                    id: detail.application.id,
                    scholarshipName: scholarshipForm.scholarshipName,
                    scholarshipPercent: scholarshipForm.scholarshipPercent,
                    customAmount: scholarshipForm.customAmount ? parseFloat(scholarshipForm.customAmount) : undefined,
                    startDate: scholarshipForm.startDate || undefined,
                    residentialPlacement: scholarshipForm.residentialPlacement || undefined,
                    adminNotes: scholarshipForm.adminNotes || undefined,
                  })}
                  disabled={!scholarshipForm.scholarshipName || assignScholarship.isPending}
                  className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold"
                >
                  {assignScholarship.isPending ? t("crm.assigning") : t("crm.assignAccept")}
                </Button>
                <Button variant="outline" onClick={() => setShowScholarshipModal(false)} className="border-white/20 text-white/70 bg-transparent">{t("crm.cancel")}</Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Award Letter Modal */}
      {showAwardLetter && awardLetter && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Letter Header */}
            <div className="bg-gradient-to-r from-teal-700 to-emerald-700 p-8 text-white rounded-t-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center font-black text-2xl">U</div>
                  <div>
                    <div className="font-black text-lg">Universal One International Academy</div>
                    <div className="text-white/70 text-sm">Official Scholarship Award Letter</div>
                  </div>
                </div>
                <button onClick={() => setShowAwardLetter(false)} className="text-white/60 hover:text-white"><X className="w-6 h-6" /></button>
              </div>
              <div className="text-white/60 text-sm">Issued: {awardLetter.issueDate}</div>
            </div>

            {/* Letter Body */}
            <div className="p-8 space-y-6 text-slate-800" id="award-letter-content">
              <div>
                <p className="text-slate-600 mb-1">Dear {awardLetter.parentName},</p>
                <p className="text-slate-700 leading-relaxed">
                  We are delighted to inform you that <strong>{awardLetter.studentFirstName} {awardLetter.studentLastName}</strong> has been accepted to Universal One International Academy and has been awarded the <strong>{awardLetter.scholarshipName}</strong>.
                </p>
              </div>

              {/* Award Summary */}
              <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Award className="w-6 h-6 text-amber-600" />
                  <h3 className="font-black text-amber-800 text-lg">Scholarship Award Summary</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-amber-600 text-xs uppercase tracking-wider font-bold">Award Name</div>
                    <div className="font-bold text-slate-800">{awardLetter.scholarshipName}</div>
                  </div>
                  <div>
                    <div className="text-amber-600 text-xs uppercase tracking-wider font-bold">Scholarship %</div>
                    <div className="font-black text-2xl text-amber-700">{awardLetter.scholarshipPct}%</div>
                  </div>
                  <div>
                    <div className="text-amber-600 text-xs uppercase tracking-wider font-bold">Program Tuition</div>
                    <div className="font-bold text-slate-800">{awardLetter.sym}{awardLetter.baseTuition.toLocaleString()} {awardLetter.currency}</div>
                  </div>
                  <div>
                    <div className="text-amber-600 text-xs uppercase tracking-wider font-bold">Scholarship Award</div>
                    <div className="font-black text-xl text-green-700">{awardLetter.sym}{awardLetter.awardAmount.toLocaleString()} {awardLetter.currency}</div>
                  </div>
                  <div className="col-span-2 bg-teal-50 border border-teal-200 rounded-lg p-3">
                    <div className="text-teal-600 text-xs uppercase tracking-wider font-bold">Family Investment</div>
                    <div className="font-black text-2xl text-teal-800">{awardLetter.sym}{awardLetter.familyInvestment.toLocaleString()} {awardLetter.currency}</div>
                  </div>
                </div>
              </div>

              {/* Enrollment Details */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4">
                <div>
                  <div className="text-slate-500 text-xs uppercase tracking-wider font-bold">Student ID</div>
                  <div className="font-mono font-bold text-teal-700">{awardLetter.studentId}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-xs uppercase tracking-wider font-bold">Program</div>
                  <div className="font-bold text-slate-800">{awardLetter.programName}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-xs uppercase tracking-wider font-bold">Start Date</div>
                  <div className="font-bold text-slate-800">{awardLetter.startDate}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-xs uppercase tracking-wider font-bold">Placement</div>
                  <div className="font-bold text-slate-800">{awardLetter.residentialPlacement}</div>
                </div>
              </div>

              <p className="text-slate-600 text-sm leading-relaxed">
                To confirm enrollment, please contact our admissions team with your Student ID <strong>{awardLetter.studentId}</strong>. We look forward to welcoming {awardLetter.studentFirstName} to the Universal One family.
              </p>

              <div className="border-t pt-4">
                <div className="font-bold text-slate-800">Universal One International Academy</div>
                <div className="text-slate-500 text-sm">admissions@universaloneacademy.com</div>
                <div className="text-slate-400 text-xs mt-2">Campuses: Mérida, Mexico · Denver, USA</div>
              </div>
            </div>

            {/* Actions */}
            <div className="px-8 pb-8 flex gap-3">
              <Button onClick={() => window.print()} className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold">
                <Printer className="w-4 h-4 mr-2" /> Print / Save PDF
              </Button>
              <Button variant="outline" onClick={() => setShowAwardLetter(false)} className="border-slate-300 text-slate-600">
                Close
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Archive Confirmation Dialog */}
      <AlertDialog open={!!confirmArchiveId} onOpenChange={open => !open && setConfirmArchiveId(null)}>
        <AlertDialogContent className="admin-light-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-amber-300">
              <Archive className="w-5 h-5" /> Archive Application
            </AlertDialogTitle>
            <AlertDialogDescription className="text-white/60">
              This application will be moved to the archive and hidden from the main pipeline. You can restore it at any time by toggling "Show Archived" in the filter bar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/10 border-white/20 text-white hover:bg-white/20">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmArchiveId && archiveMutation.mutate({ id: confirmArchiveId })}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
            >
              Archive Application
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!confirmDeleteId} onOpenChange={open => !open && setConfirmDeleteId(null)}>
        <AlertDialogContent className="admin-light-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-400">
              <AlertTriangle className="w-5 h-5" /> Delete Application
            </AlertDialogTitle>
            <AlertDialogDescription className="text-white/60">
              This will permanently remove the application from the pipeline. The record is soft-deleted and cannot be recovered from the admin panel. Are you sure?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/10 border-white/20 text-white hover:bg-white/20">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmDeleteId && deleteMutation.mutate({ id: confirmDeleteId })}
              className="bg-red-600 hover:bg-red-700 text-white font-bold"
            >
              Yes, Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Notify Family Modal */}
      {showNotifyModal && detail && (
        <div className="fixed inset-0 bg-slate-950/30 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="admin-light-modal-panel rounded-2xl p-8 max-w-lg w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white text-xl font-black">Log Family Notification</h2>
              <button onClick={() => setShowNotifyModal(false)} className="text-white/40 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="bg-teal-600/10 border border-teal-500/20 rounded-xl p-4 mb-6">
              <div className="text-teal-300 font-bold">{detail.application.studentFirstName} {detail.application.studentLastName}</div>
              <div className="text-white/50 text-sm">{detail.application.parentName} · {detail.application.parentEmail}</div>
            </div>
            <div className="space-y-4">
              <div>
                <Label className="text-white/80 text-sm mb-2 block">Message / Note to Family</Label>
                <Textarea
                  value={notifyMessage}
                  onChange={e => setNotifyMessage(e.target.value)}
                  placeholder="e.g. Your application is under review. We will contact you within 3 business days..."
                  rows={5}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                />
              </div>
              <div className="text-white/40 text-xs">This logs the notification in the activity log and alerts the admin team.</div>
              <div className="flex gap-3">
                <Button
                  onClick={() => notifyFamily.mutate({ id: detail.application.id, message: notifyMessage })}
                  disabled={!notifyMessage.trim() || notifyFamily.isPending}
                  className="flex-1 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold"
                >
                  {notifyFamily.isPending ? "Logging..." : "Log Notification"}
                </Button>
                <Button variant="outline" onClick={() => setShowNotifyModal(false)} className="border-white/20 text-white/70 bg-transparent">Cancel</Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// ─── Journal Review Panel ────────────────────────────────────────────────────

interface JournalReviewPanelProps {
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  selectedId: number | null;
  setSelectedId: (v: number | null) => void;
  reviewNotes: string;
  setReviewNotes: (v: string) => void;
  reviewParentEmail: string;
  setReviewParentEmail: (v: string) => void;
}

const JOURNAL_STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  held: "bg-orange-100 text-orange-800",
  rejected: "bg-red-100 text-red-800",
  forwarded_to_parent: "bg-blue-100 text-blue-800",
};

const JOURNAL_SECTION_LABELS: Record<string, string> = {
  sportsAndPractice: "🏆 Sports & Practice",
  academics: "📚 Academics",
  homeDormLife: "🏠 Home / Dorm Life",
  communityAndSocial: "👥 Community & Social",
  overallReflection: "⭐ Overall Reflection",
};

function JournalReviewPanel({
  statusFilter, setStatusFilter,
  selectedId, setSelectedId,
  reviewNotes, setReviewNotes,
  reviewParentEmail, setReviewParentEmail,
}: JournalReviewPanelProps) {
  const { language, t } = useLanguage();
  const utils = trpc.useUtils();
  const journalStatusLabel = (status: string) => t(`crm.journal.${status === "forwarded_to_parent" ? "forwarded" : status}`);

  const { data: journals, isLoading } = trpc.journal.adminList.useQuery({
    status: (statusFilter && statusFilter !== "all") ? statusFilter : undefined,
  });

  const { data: detail } = trpc.journal.adminGet.useQuery(
    { id: selectedId! },
    { enabled: !!selectedId }
  );

  const reviewMutation = trpc.journal.review.useMutation({
    onSuccess: () => {
      utils.journal.adminList.invalidate();
      utils.journal.adminGet.invalidate();
      setReviewNotes("");
      toast.success("Journal reviewed successfully");
    },
    onError: () => toast.error("Failed to review journal"),
  });

  const forwardMutation = trpc.journal.forwardToParent.useMutation({
    onSuccess: () => {
      utils.journal.adminList.invalidate();
      utils.journal.adminGet.invalidate();
      setReviewParentEmail("");
      toast.success("Journal forwarded to parent");
    },
    onError: () => toast.error("Failed to forward journal"),
  });

  function parseSection(raw: string | null | undefined): Record<string, string> {
    if (!raw) return {};
    try { return JSON.parse(raw); } catch { return {}; }
  }

  return (
    <div className="px-6 pb-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Journal List */}
      <div className="lg:col-span-2">
        <div className="flex gap-2 mb-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="bg-white/5 border-white/10 text-white w-44">
              <SelectValue placeholder={t("crm.journal.allStatuses")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("crm.journal.allStatuses")}</SelectItem>
              <SelectItem value="pending">{t("crm.journal.pending")}</SelectItem>
              <SelectItem value="approved">{t("crm.journal.approved")}</SelectItem>
              <SelectItem value="held">{t("crm.journal.held")}</SelectItem>
              <SelectItem value="rejected">{t("crm.journal.rejected")}</SelectItem>
              <SelectItem value="forwarded_to_parent">{t("crm.journal.forwarded")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-6 h-6 border-4 border-teal-500 border-t-transparent rounded-full" />
          </div>
        ) : !journals || journals.length === 0 ? (
          <div className="text-center py-12 text-white/40">
            <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>{t("crm.journal.none")}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {journals.map((j) => (
              <button
                key={j.id}
                onClick={() => setSelectedId(j.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${selectedId === j.id ? "bg-teal-600/20 border-teal-500" : "bg-white/5 border-white/10 hover:border-white/30"}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white font-bold text-sm">{t("crm.journal.week")} {j.weekNumber} · {j.schoolYear}</span>
                  <Badge className={`text-xs ${JOURNAL_STATUS_COLORS[j.status] || "bg-slate-700 text-slate-300"}`}>
                    {journalStatusLabel(j.status)}
                  </Badge>
                </div>
                <div className="text-white/50 text-xs">
                  {t("crm.journal.studentId")}: {j.studentId} · {new Date(j.submittedAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US")}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Journal Detail + Review */}
      <div className="lg:col-span-3">
        {!selectedId ? (
          <div className="flex items-center justify-center h-64 text-white/30">
            <div className="text-center">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>{t("crm.journal.select")}</p>
            </div>
          </div>
        ) : !detail ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-6 h-6 border-4 border-teal-500 border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Header */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-white font-black text-lg">{t("crm.journal.week")} {detail.journal.weekNumber}</h3>
                  <p className="text-white/50 text-sm">{t("crm.journal.schoolYear")} {detail.journal.schoolYear} · {t("crm.journal.studentId")} {detail.journal.studentId}</p>
                </div>
                <Badge className={`${JOURNAL_STATUS_COLORS[detail.journal.status] || "bg-slate-700 text-slate-300"}`}>
                  {journalStatusLabel(detail.journal.status)}
                </Badge>
              </div>
              <p className="text-white/40 text-xs">{t("crm.journal.submitted")}: {new Date(detail.journal.submittedAt).toLocaleString(language === "es" ? "es-MX" : "en-US")}</p>
            </div>

            {/* Five sections */}
            {Object.entries(JOURNAL_SECTION_LABELS).map(([sectionKey, sectionLabel]) => {
              const data = parseSection((detail.journal as unknown as Record<string, string | null>)[sectionKey]);
              const hasContent = Object.values(data).some(v => v && v.trim());
              return (
                <Card key={sectionKey} className="bg-white/5 border-white/10">
                  <CardHeader className="pb-2 pt-4 px-5">
                    <CardTitle className="text-white text-sm font-bold">{sectionLabel}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-4">
                    {!hasContent ? (
                      <p className="text-white/30 text-sm italic">{t("crm.journal.noContent")}</p>
                    ) : (
                      <div className="space-y-3">
                        {Object.entries(data).map(([key, value]) => {
                          if (!value || !value.trim()) return null;
                          return (
                            <div key={key}>
                              <div className="text-white/40 text-xs uppercase tracking-wider mb-0.5">{key.replace(/([A-Z])/g, " $1").trim()}</div>
                              <p className="text-white/80 text-sm leading-relaxed">{value}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}

            {/* Review Panel */}
            <Card className="bg-teal-900/30 border-teal-700">
              <CardHeader className="pb-2 pt-4 px-5">
                <CardTitle className="text-teal-300 text-sm font-bold flex items-center gap-2">
                  <Edit className="w-4 h-4" /> {t("crm.journal.adminReview")}
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5 space-y-4">
                <div>
                  <Label className="text-white/70 text-xs mb-1 block">{t("crm.journal.notes")}</Label>
                  <Textarea
                    value={reviewNotes}
                    onChange={e => setReviewNotes(e.target.value)}
                    placeholder={t("crm.journal.notesPlaceholder")}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 min-h-[80px] resize-none text-sm"
                  />
                </div>
                <div className="flex gap-2 flex-wrap">
                  {(["approved", "held", "rejected"] as const).map(decision => (
                    <Button
                      key={decision}
                      size="sm"
                      disabled={reviewMutation.isPending}
                      onClick={() => reviewMutation.mutate({ journalId: selectedId, decision, internalNotes: reviewNotes || undefined })}
                      className={
                        decision === "approved" ? "bg-green-600 hover:bg-green-700 text-white" :
                        decision === "held" ? "bg-orange-600 hover:bg-orange-700 text-white" :
                        "bg-red-600 hover:bg-red-700 text-white"
                      }
                    >
                      {decision === "approved" ? `✓ ${t("crm.journal.approve")}` : decision === "held" ? `⏸ ${t("crm.journal.hold")}` : `✗ ${t("crm.journal.rejected")}`}
                    </Button>
                  ))}
                </div>

                <div className="border-t border-white/10 pt-4">
                  <Label className="text-white/70 text-xs mb-1 block">{t("crm.journal.forwardEmail")}</Label>
                  <div className="flex gap-2">
                    <Input
                      value={reviewParentEmail}
                      onChange={e => setReviewParentEmail(e.target.value)}
                      placeholder="parent@email.com"
                      className="bg-white/5 border-white/10 text-white placeholder:text-white/30 text-sm flex-1"
                    />
                    <Button
                      size="sm"
                      disabled={forwardMutation.isPending || !reviewParentEmail}
                      onClick={() => forwardMutation.mutate({
                        journalId: selectedId,
                        parentEmail: reviewParentEmail,
                        studentName: `Student ${detail.journal.studentId}`,
                        weekNumber: detail.journal.weekNumber,
                      })}
                      className="bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
                    >
                      <Bell className="w-3.5 h-3.5 mr-1" /> {t("crm.journal.forward")}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Staff Management Panel ──────────────────────────────────────────────────

function StaffManagementPanel() {
  const { language, t } = useLanguage();
  const utils = trpc.useUtils();
  const { data: staffList, isLoading } = trpc.staffAuth.list.useQuery(undefined, { retry: false });

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "teacher">("teacher");

  const [resetId, setResetId] = useState<number | null>(null);
  const [resetPassword, setResetPasswordValue] = useState("");

  const createMutation = trpc.staffAuth.create.useMutation({
    onSuccess: () => {
      utils.staffAuth.list.invalidate();
      setShowCreateForm(false);
      setNewName(""); setNewEmail(""); setNewPassword(""); setNewRole("teacher");
      toast.success(t("crm.staff.created"));
    },
    onError: (err) => toast.error(err.message || t("crm.staff.createFailed")),
  });

  const toggleMutation = trpc.staffAuth.toggleActive.useMutation({
    onSuccess: () => { utils.staffAuth.list.invalidate(); toast.success(t("crm.staff.statusUpdated")); },
    onError: () => toast.error(t("crm.staff.statusFailed")),
  });

  const resetMutation = trpc.staffAuth.resetPassword.useMutation({
    onSuccess: () => {
      utils.staffAuth.list.invalidate();
      setResetId(null);
      setResetPasswordValue("");
      toast.success(t("crm.staff.resetSuccess"));
    },
    onError: () => toast.error(t("crm.staff.resetFailed")),
  });

  return (
    <div className="px-6 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-white text-xl font-black flex items-center gap-2">
            <UserCog className="w-5 h-5 text-teal-400" /> {t("crm.staff.title")}
          </h2>
          <p className="text-white/50 text-sm mt-0.5">{t("crm.staff.subtitle")}</p>
        </div>
        <Button
          onClick={() => setShowCreateForm(v => !v)}
          className="bg-teal-600 hover:bg-teal-500 text-white gap-2"
        >
          <Plus className="w-4 h-4" /> {t("crm.staff.add")}
        </Button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6"
        >
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-teal-400" /> {t("crm.staff.new")}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="space-y-1">
              <Label className="text-white/70 text-xs">{t("crm.staff.fullName")}</Label>
              <Input
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Jane Smith"
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-white/70 text-xs">{t("crm.staff.emailAddress")}</Label>
              <Input
                type="email"
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                placeholder="jane@universaloneacademy.com"
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-white/70 text-xs">{t("crm.staff.password")}</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-white/70 text-xs">{t("crm.staff.role")}</Label>
              <Select value={newRole} onValueChange={v => setNewRole(v as "admin" | "teacher")}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="teacher">
                    <span className="flex items-center gap-2"><BookOpen className="w-3.5 h-3.5" /> {t("crm.staff.teacherOnly")}</span>
                  </SelectItem>
                  <SelectItem value="admin">
                    <span className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5" /> {t("crm.staff.adminFull")}</span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => createMutation.mutate({ name: newName, email: newEmail, password: newPassword, role: newRole })}
              disabled={createMutation.isPending || !newName || !newEmail || !newPassword}
              className="bg-teal-600 hover:bg-teal-500 text-white"
            >
              {createMutation.isPending ? t("crm.staff.creating") : t("crm.staff.create")}
            </Button>
            <Button variant="outline" onClick={() => setShowCreateForm(false)} className="border-white/20 text-white/70 bg-transparent">
              {t("crm.cancel")}
            </Button>
          </div>
        </motion.div>
      )}

      {/* Staff List */}
      {isLoading ? (
        <div className="text-white/50 text-center py-12">{t("crm.staff.loading")}</div>
      ) : !staffList?.length ? (
        <div className="text-center py-16 text-white/30">
          <UserCog className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <div className="text-lg">{t("crm.staff.none")}</div>
          <div className="text-sm mt-1">{t("crm.staff.noneBody")}</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {staffList.map(staff => (
            <Card key={staff.id} className="bg-white/5 border-white/10">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-bold text-white">{staff.name}</div>
                    <div className="text-white/50 text-xs mt-0.5">{staff.email}</div>
                  </div>
                  <Badge className={`text-xs border ${staff.role === "admin" ? "bg-teal-600/20 text-teal-300 border-teal-500/30" : "bg-blue-600/20 text-blue-300 border-blue-500/30"}`}>
                    {staff.role === "admin" ? <><ShieldCheck className="w-3 h-3 mr-1 inline" />{t("crm.role.admin")}</> : <><BookOpen className="w-3 h-3 mr-1 inline" />{t("crm.role.teacher")}</>}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <div className={`w-2 h-2 rounded-full ${staff.isActive ? "bg-green-400" : "bg-red-400"}`} />
                  <span className="text-white/50 text-xs">{staff.isActive ? t("crm.staff.active") : t("crm.staff.inactive")}</span>
                  {staff.lastLoginAt && (
                    <span className="text-white/30 text-xs ml-auto">
                      {t("crm.staff.lastLogin")}: {new Date(staff.lastLoginAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US")}
                    </span>
                  )}
                </div>

                {/* Reset password form inline */}
                {resetId === staff.id ? (
                  <div className="space-y-2 mb-3">
                    <Input
                      type="password"
                      value={resetPassword}
                      onChange={e => setResetPasswordValue(e.target.value)}
                      placeholder={t("crm.staff.newPassword")}
                      className="bg-white/5 border-white/10 text-white placeholder:text-white/30 text-sm"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        disabled={resetMutation.isPending || resetPassword.length < 8}
                        onClick={() => resetMutation.mutate({ id: staff.id, newPassword: resetPassword })}
                        className="bg-amber-600 hover:bg-amber-500 text-white text-xs flex-1"
                      >
                        {resetMutation.isPending ? t("crm.staff.saving") : t("crm.staff.setPassword")}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => { setResetId(null); setResetPasswordValue(""); }} className="border-white/20 text-white/60 bg-transparent text-xs">
                        {t("crm.cancel")}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleMutation.mutate({ id: staff.id, isActive: !staff.isActive })}
                      disabled={toggleMutation.isPending}
                      className={`flex-1 text-xs gap-1.5 border-white/20 bg-transparent ${staff.isActive ? "text-red-400 hover:text-red-300 hover:border-red-400/50" : "text-green-400 hover:text-green-300 hover:border-green-400/50"}`}
                    >
                      {staff.isActive ? <><ToggleLeft className="w-3.5 h-3.5" /> {t("crm.staff.deactivate")}</> : <><ToggleRight className="w-3.5 h-3.5" /> {t("crm.staff.activate")}</>}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setResetId(staff.id)}
                      className="text-xs gap-1.5 border-white/20 text-amber-400 hover:text-amber-300 hover:border-amber-400/50 bg-transparent"
                    >
                      <KeyRound className="w-3.5 h-3.5" /> {t("crm.staff.resetPassword")}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Staff Applications Panel ────────────────────────────────────────────────
function StaffApplicationsPanel() {
  const { language, t } = useLanguage();
  const utils = trpc.useUtils();
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notesInput, setNotesInput] = useState("");

  const { data: apps, isLoading } = trpc.staffApplications.adminList.useQuery(
    { status: statusFilter || undefined },
    { staleTime: 30_000 }
  );

  const updateStatus = trpc.staffApplications.updateStatus.useMutation({
    onSuccess: () => {
      utils.staffApplications.adminList.invalidate();
      toast.success(t("crm.staffApps.statusUpdated"));
    },
    onError: () => toast.error(t("crm.staffApps.statusFailed")),
  });

  const selected = apps?.find(a => a.id === selectedId);

  const STATUS_COLORS: Record<string, string> = {
    new: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    reviewing: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    interview: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    hired: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    declined: "bg-red-500/20 text-red-300 border-red-500/30",
  };
  const statusLabel = (status: "new" | "reviewing" | "interview" | "hired" | "declined") => t(`crm.staffApps.${status}`);

  return (
    <div className="px-6 pb-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* List */}
      <div className="lg:col-span-2">
        <div className="flex gap-3 mb-4 flex-wrap">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white">
              <SelectValue placeholder={t("crm.staffApps.allStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("crm.staffApps.allStatus")}</SelectItem>
              <SelectItem value="new">{t("crm.staffApps.new")}</SelectItem>
              <SelectItem value="reviewing">{t("crm.staffApps.reviewing")}</SelectItem>
              <SelectItem value="interview">{t("crm.staffApps.interview")}</SelectItem>
              <SelectItem value="hired">{t("crm.staffApps.hired")}</SelectItem>
              <SelectItem value="declined">{t("crm.staffApps.declined")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="text-white/40 text-sm py-8 text-center">{t("crm.staffApps.loading")}</div>
        ) : !apps?.length ? (
          <div className="text-white/40 text-sm py-8 text-center">{t("crm.staffApps.none")}</div>
        ) : (
          <div className="space-y-3">
            {apps.map(app => (
              <Card
                key={app.id}
                onClick={() => { setSelectedId(app.id); setNotesInput(app.adminNotes ?? ""); }}
                className={`cursor-pointer transition-all border ${selectedId === app.id ? "bg-purple-600/20 border-purple-500/50" : "bg-white/5 border-white/10 hover:border-white/30"}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-1">
                    <div className="font-bold text-white text-sm">{app.fullName}</div>
                    <Badge className={`text-xs border ${STATUS_COLORS[app.status] ?? "bg-white/10 text-white/50 border-white/20"}`}>
                      {statusLabel(app.status as "new" | "reviewing" | "interview" | "hired" | "declined")}
                    </Badge>
                  </div>
                  <div className="text-white/50 text-xs mb-1">{app.email}</div>
                  <div className="text-purple-300 text-xs font-medium">{app.positionInterest}</div>
                  <div className="text-white/30 text-xs mt-1">{app.appId} · {new Date(app.createdAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US")}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Detail */}
      <div className="lg:col-span-3">
        {!selected ? (
          <div className="flex items-center justify-center h-64 text-white/30 text-sm">
            {t("crm.staffApps.select")}
          </div>
        ) : (
          <Card className="bg-white/5 border-white/10">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-white text-xl font-black">{selected.fullName}</CardTitle>
                  <CardDescription className="text-white/50">{selected.appId}</CardDescription>
                </div>
                <Badge className={`text-xs border ${STATUS_COLORS[selected.status] ?? "bg-white/10 text-white/50 border-white/20"}`}>
                  {statusLabel(selected.status as "new" | "reviewing" | "interview" | "hired" | "declined")}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Contact info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-white/40 text-xs mb-1">{t("crm.email.to")}</div>
                  <div className="text-white font-medium">{selected.email}</div>
                </div>
                {selected.phone && (
                  <div>
                    <div className="text-white/40 text-xs mb-1">{t("crm.phone")}</div>
                    <div className="text-white font-medium">{selected.phone}</div>
                  </div>
                )}
                <div>
                  <div className="text-white/40 text-xs mb-1">{t("crm.staffApps.position")}</div>
                  <div className="text-purple-300 font-semibold">{selected.positionInterest}</div>
                </div>
                <div>
                  <div className="text-white/40 text-xs mb-1">{t("crm.staffApps.applied")}</div>
                  <div className="text-white">{new Date(selected.createdAt).toLocaleString(language === "es" ? "es-MX" : "en-US")}</div>
                </div>
              </div>

              {/* CV */}
              {selected.cvUrl && (
                <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
                  <div className="text-white/60 text-xs mb-2 font-semibold uppercase tracking-wide">{t("crm.staffApps.resume")}</div>
                  <a
                    href={selected.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-purple-300 hover:text-purple-200 text-sm font-medium"
                  >
                    <FileText className="w-4 h-4" /> {t("crm.staffApps.viewResume")} ↗
                  </a>
                </div>
              )}

              {/* Cover Letter */}
              {selected.coverLetter && (
                <div>
                  <div className="text-white/40 text-xs mb-2 font-semibold uppercase tracking-wide">{t("crm.staffApps.coverLetter")}</div>
                  <div className="bg-white/5 rounded-xl p-4 text-white/70 text-sm leading-relaxed whitespace-pre-wrap">
                    {selected.coverLetter}
                  </div>
                </div>
              )}

              {/* Status Update */}
              <div className="border-t border-white/10 pt-4">
                <div className="text-white/60 text-xs mb-3 font-semibold uppercase tracking-wide">{t("crm.staffApps.updateStatus")}</div>
                <div className="flex gap-2 flex-wrap mb-4">
                  {(["new", "reviewing", "interview", "hired", "declined"] as const).map(s => (
                    <button
                      key={s}
                      onClick={() => updateStatus.mutate({ id: selected.id, status: s })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border capitalize ${
                        selected.status === s
                          ? (STATUS_COLORS[s] ?? "bg-white/20 text-white border-white/30")
                          : "bg-white/5 text-white/40 border-white/10 hover:border-white/30 hover:text-white/70"
                      }`}
                    >
                      {statusLabel(s)}
                    </button>
                  ))}
                </div>

                {/* Reply Email */}
                <ReplyEmailPanel
                  toEmail={selected.email}
                  toName={selected.fullName}
                  staffAppId={selected.id}
                  placeholders={{
                    name: selected.fullName,
                    email: selected.email,
                    position: selected.positionInterest ?? "",
                    appId: selected.appId ?? "",
                  }}
                />

                {/* Admin Notes */}
                <div>
                  <Label className="text-white/60 text-xs mb-2 block font-semibold uppercase tracking-wide">{t("crm.staffApps.notes")}</Label>
                  <Textarea
                    value={notesInput}
                    onChange={e => setNotesInput(e.target.value)}
                    placeholder={t("crm.staffApps.notesPlaceholder")}
                    rows={3}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30 resize-none text-sm mb-2"
                  />
                  <Button
                    size="sm"
                    onClick={() => updateStatus.mutate({ id: selected.id, adminNotes: notesInput })}
                    disabled={updateStatus.isPending}
                    className="bg-purple-600 hover:bg-purple-700 text-white text-xs"
                  >
                    {t("crm.staffApps.saveNotes")}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── Google Admins Panel ─────────────────────────────────────────────────────
function GoogleAdminsPanel() {
  const { language, t } = useLanguage();
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "teacher">("teacher");
  const utils = trpc.useUtils();

  const { data: accounts, isLoading } = trpc.googleAdmins.list.useQuery(undefined, { retry: false });

  const addMutation = trpc.googleAdmins.add.useMutation({
    onSuccess: () => {
      utils.googleAdmins.list.invalidate();
      setNewEmail(""); setNewName(""); setNewRole("teacher");
      toast.success(t("crm.google.added"));
    },
    onError: (err) => toast.error(err.message || t("crm.google.addFailed")),
  });

  const toggleMutation = trpc.googleAdmins.toggleActive.useMutation({
    onSuccess: () => { utils.googleAdmins.list.invalidate(); toast.success(t("crm.google.statusUpdated")); },
    onError: () => toast.error(t("crm.google.statusFailed")),
  });

  const updateRoleMutation = trpc.googleAdmins.updateRole.useMutation({
    onSuccess: () => { utils.googleAdmins.list.invalidate(); toast.success(t("crm.google.roleUpdated")); },
    onError: () => toast.error(t("crm.google.roleFailed")),
  });

  const removeMutation = trpc.googleAdmins.remove.useMutation({
    onSuccess: () => { utils.googleAdmins.list.invalidate(); toast.success(t("crm.google.removed")); },
    onError: () => toast.error(t("crm.google.removeFailed")),
  });

  return (
    <div className="px-6 pb-6 max-w-3xl">
      <Card className="bg-white/5 border-white/10 mb-6">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            {t("crm.google.title")}
          </CardTitle>
          <CardDescription className="text-white/50">
            {t("crm.google.subtitle")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Add new account form */}
          <div className="bg-white/5 rounded-xl p-4 mb-6 border border-white/10">
            <h3 className="text-white font-semibold mb-3 text-sm">{t("crm.google.addTitle")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <div className="sm:col-span-2">
                <Label className="text-white/60 text-xs mb-1 block">{t("crm.google.emailAddress")}</Label>
                <Input
                  type="email"
                  placeholder="colleague@gmail.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
                />
              </div>
              <div>
                <Label className="text-white/60 text-xs mb-1 block">{t("crm.staff.role")}</Label>
                <Select value={newRole} onValueChange={(v) => setNewRole(v as "admin" | "teacher")}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="teacher">{t("crm.role.teacher")}</SelectItem>
                    <SelectItem value="admin">{t("crm.role.admin")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="mb-3">
              <Label className="text-white/60 text-xs mb-1 block">{t("crm.google.displayName")}</Label>
              <Input
                placeholder={t("crm.google.displayNamePlaceholder")}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/30"
              />
            </div>
            <Button
              onClick={() => addMutation.mutate({ email: newEmail, name: newName || undefined, role: newRole })}
              disabled={!newEmail || addMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
              size="sm"
            >
              <Plus className="w-4 h-4" />
              {addMutation.isPending ? t("crm.google.adding") : t("crm.google.add")}
            </Button>
          </div>

          {/* Accounts list */}
          {isLoading && <div className="text-white/40 text-center py-6">{t("crm.google.loading")}</div>}
          {!isLoading && (!accounts || accounts.length === 0) && (
            <div className="text-center py-8 text-white/40">
              <ShieldCheck className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">{t("crm.google.none")}</p>
              <p className="text-xs mt-1">{t("crm.google.noneBody")}</p>
            </div>
          )}
          {accounts && accounts.length > 0 && (
            <div className="space-y-3">
              {accounts.map((acct) => (
                <div key={acct.id} className={`flex items-center justify-between p-3 rounded-xl border ${acct.isActive ? "bg-white/5 border-white/10" : "bg-red-900/10 border-red-500/20 opacity-60"}`}>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${acct.role === "admin" ? "bg-blue-600/30 text-blue-300" : "bg-teal-600/30 text-teal-300"}`}>
                      {(acct.name ?? acct.email)[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-white font-medium text-sm truncate">{acct.name ?? acct.email}</div>
                      <div className="text-white/40 text-xs truncate">{acct.email}</div>
                      {acct.lastLoginAt && (
                        <div className="text-white/30 text-xs">{t("crm.google.lastLogin")}: {new Date(acct.lastLoginAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US")}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <Select
                      value={acct.role}
                      onValueChange={(v) => updateRoleMutation.mutate({ id: acct.id, role: v as "admin" | "teacher" })}
                    >
                      <SelectTrigger className="w-24 h-7 text-xs bg-white/10 border-white/20 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="teacher">{t("crm.role.teacher")}</SelectItem>
                        <SelectItem value="admin">{t("crm.role.admin")}</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleMutation.mutate({ id: acct.id, isActive: !acct.isActive })}
                      className={`h-7 px-2 text-xs border ${acct.isActive ? "border-green-500/30 text-green-400 hover:bg-green-500/10 bg-transparent" : "border-red-500/30 text-red-400 hover:bg-red-500/10 bg-transparent"}`}
                    >
                      {acct.isActive ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { if (confirm(t("crm.google.removeConfirm").replace("{email}", acct.email))) removeMutation.mutate({ id: acct.id }); }}
                      className="h-7 px-2 text-xs border-red-500/30 text-red-400 hover:bg-red-500/10 bg-transparent"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 p-3 bg-blue-900/20 border border-blue-500/20 rounded-lg">
            <p className="text-blue-300 text-xs font-medium mb-1">📋 {t("crm.google.howTitle")}</p>
            <p className="whitespace-pre-line text-blue-200/60 text-xs">{t("crm.google.howSteps")}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Shared helper: fill {name} {email} {leadId} {position} {appId} ──────────
function fillPlaceholders(
  text: string,
  vars: { name?: string; email?: string; leadId?: string; position?: string; appId?: string }
): string {
  return text
    .replace(/\{name\}/g, vars.name ?? "")
    .replace(/\{email\}/g, vars.email ?? "")
    .replace(/\{leadId\}/g, vars.leadId ?? "")
    .replace(/\{position\}/g, vars.position ?? "")
    .replace(/\{appId\}/g, vars.appId ?? "");
}

// ─── Branded HTML email builder (mirrors server/emailService.ts) ──────────────
function buildPreviewHtml(body: string, subject: string): string {
  const isHtml = /<[a-z][\s\S]*>/i.test(body);
  const contentHtml = isHtml ? body : body.replace(/\n/g, "<br>");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>${subject.replace(/</g, "&lt;")}</title>
  <style>
    body{margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif;}
    .wrapper{max-width:620px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);}
    .header{background:linear-gradient(135deg,#0d9488 0%,#0f766e 100%);padding:28px 32px;text-align:center;}
    .header h1{color:#fff;font-size:18px;font-weight:700;margin:0;letter-spacing:.5px;}
    .header p{color:rgba(255,255,255,.8);font-size:12px;margin:4px 0 0;}
    .body{padding:32px;color:#1e293b;font-size:15px;line-height:1.7;}
    .body p{margin:0 0 16px;} .body ul,.body ol{padding-left:20px;margin:0 0 16px;}
    .body a{color:#0d9488;text-decoration:underline;} .body strong{font-weight:700;} .body em{font-style:italic;}
    .footer{background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 32px;text-align:center;}
    .footer p{color:#94a3b8;font-size:12px;margin:0 0 4px;} .footer a{color:#0d9488;text-decoration:none;}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>Universal One International Academy</h1>
      <p>Empowering Knowledge Seekers through S.T.E.A.M. Innovation</p>
    </div>
    <div class="body">${contentHtml}</div>
    <div class="footer">
      <p>Universal One International Academy · Calle 18 101, 97345 Conkal, Yucatán, México</p>
      <p>📞 990 101 4135 · <a href="mailto:Contact@universaloneacademy.com">Contact@universaloneacademy.com</a></p>
      <p><a href="https://universaloneacademy.com">universaloneacademy.com</a></p>
    </div>
  </div>
</body>
</html>`;
}

// ─── Email Preview Modal ──────────────────────────────────────────────────────
interface EmailPreviewModalProps {
  subject: string;
  body: string;
  toEmail: string;
  toName?: string;
  cc?: string;
  bcc?: string;
  attachments?: EmailAttachment[];
  onClose: () => void;
}
function EmailPreviewModal({ subject, body, toEmail, toName, cc, bcc, attachments = [], onClose }: EmailPreviewModalProps) {
  const { t } = useLanguage();
  const html = buildPreviewHtml(body, subject);
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-white/20 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-teal-400" />
            <span className="text-white font-bold text-sm">{t("crm.email.preview")}</span>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        {/* Meta info */}
        <div className="px-6 py-3 border-b border-white/10 space-y-1 text-xs text-white/60">
          <div><span className="text-white/40 w-10 inline-block">{t("crm.email.to")}:</span> <span className="text-white/80">{toName ? `${toName} <${toEmail}>` : toEmail}</span></div>
          {cc && <div><span className="text-white/40 w-10 inline-block">CC:</span> <span className="text-white/80">{cc}</span></div>}
          {bcc && <div><span className="text-white/40 w-10 inline-block">BCC:</span> <span className="text-white/80">{bcc}</span></div>}
          {attachments.length > 0 && <div><span className="text-white/40 w-20 inline-block">Attachments:</span> <span className="text-white/80">{attachments.map(attachment => attachment.fileName).join(", ")}</span></div>}
          <div><span className="text-white/40 w-10 inline-block">{t("crm.email.subject")}:</span> <span className="text-white/80">{subject}</span></div>
        </div>
        {/* Rendered HTML */}
        <div className="flex-1 overflow-y-auto bg-white rounded-b-2xl">
          <iframe
            srcDoc={html}
            title="Email Preview"
            className="w-full h-full min-h-[500px] border-0"
            sandbox="allow-same-origin"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Reply Email Panel ────────────────────────────────────────────────────────
interface ReplyEmailPanelProps {
  toEmail: string;
  toName?: string;
  applicationId?: number;
  staffAppId?: number;
  placeholders?: { name?: string; email?: string; leadId?: string; position?: string; appId?: string };
}
function ReplyEmailPanel({ toEmail, toName, applicationId, staffAppId, placeholders }: ReplyEmailPanelProps) {
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [attachments, setAttachments] = useState<EmailAttachment[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("none");
  const utils = trpc.useUtils();

  const { data: templates } = trpc.emailTemplates.list.all.useQuery(undefined, { retry: false });
  const { data: logs, refetch: refetchLogs } = trpc.email.logs.useQuery(
    { applicationId, staffAppId },
    { retry: false, enabled: open }
  );

  const sendMutation = trpc.email.send.useMutation({
    onSuccess: () => {
      toast.success(t("crm.email.sentSuccess"));
      setSubject("");
      setBody("");
      setCc("");
      setBcc("");
      setAttachments([]);
      setSelectedTemplateId("");
      refetchLogs();
    },
    onError: (err) => toast.error(err.message || t("crm.email.failed")),
  });

  const handleTemplateSelect = useCallback((id: string) => {
    setSelectedTemplateId(id);
    if (id === "none") { return; }
    const tpl = templates?.find(t => String(t.id) === id);
    if (!tpl) return;
    setSubject(fillPlaceholders(tpl.subject, placeholders ?? {}));
    setBody(fillPlaceholders(tpl.body, placeholders ?? {}));
  }, [templates, placeholders]);

  const previewSubject = fillPlaceholders(subject, placeholders ?? {});
  const previewBody = fillPlaceholders(body, placeholders ?? {});

  const handleSend = () => {
    if (!subject.trim() || !body.trim()) { toast.error(t("crm.email.required")); return; }
    const ccArr = cc.split(",").map(s => s.trim()).filter(Boolean);
    const bccArr = bcc.split(",").map(s => s.trim()).filter(Boolean);
    const tpl = selectedTemplateId !== "none" ? templates?.find(t => String(t.id) === selectedTemplateId) : undefined;
    sendMutation.mutate({
      toEmail,
      toName,
      cc: ccArr.length ? ccArr : undefined,
      bcc: bccArr.length ? bccArr : undefined,
      subject: previewSubject,
      body: previewBody,
      templateId: tpl?.id,
      templateName: tpl?.name,
      attachments: attachments.length > 0 ? attachments : undefined,
      applicationId,
      staffAppId,
    });
  };

  return (
    <div className="border border-teal-500/30 rounded-xl overflow-hidden">
      {/* Collapsible header */}
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 bg-teal-900/20 hover:bg-teal-900/30 transition-colors"
      >
        <div className="flex items-center gap-2 text-teal-300 font-semibold text-sm">
          <Mail className="w-4 h-4" />
          {t("crm.email.reply")}
          {logs && logs.length > 0 && (
            <span className="bg-teal-600/40 text-teal-200 text-xs px-1.5 py-0.5 rounded-full">{logs.length} {t("crm.email.sent")}</span>
          )}
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-teal-400" /> : <ChevronDown className="w-4 h-4 text-teal-400" />}
      </button>

      {open && (
        <div className="px-4 pb-4 pt-3 bg-slate-800/60 space-y-3">
          {/* To */}
          <div>
            <Label className="text-white/50 text-xs mb-1 block">{t("crm.email.to")}</Label>
            <div className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white/70 text-sm">
              {toName ? `${toName} <${toEmail}>` : toEmail}
            </div>
          </div>

          {/* CC */}
          <div>
            <Label className="text-white/50 text-xs mb-1 block">CC <span className="text-white/30">({t("crm.email.commaSeparated")})</span></Label>
            <Input
              value={cc}
              onChange={e => setCc(e.target.value)}
              placeholder="colleague@school.com, director@school.com"
              className="bg-white/5 border-white/10 text-white placeholder:text-white/20 text-sm h-8"
            />
          </div>

          {/* BCC */}
          <div>
            <Label className="text-white/50 text-xs mb-1 block">BCC <span className="text-white/30">({t("crm.email.commaSeparated")})</span></Label>
            <Input
              value={bcc}
              onChange={e => setBcc(e.target.value)}
              placeholder="admin@school.com"
              className="bg-white/5 border-white/10 text-white placeholder:text-white/20 text-sm h-8"
            />
          </div>

          {/* Template picker */}
          <div>
            <Label className="text-white/50 text-xs mb-1 block">{t("crm.email.loadTemplate")}</Label>
            <Select value={selectedTemplateId} onValueChange={handleTemplateSelect}>
              <SelectTrigger className="bg-white/5 border-white/10 text-white text-sm h-8">
                <SelectValue placeholder={t("crm.email.chooseTemplate")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t("crm.email.noTemplate")}</SelectItem>
                {templates?.map(t => (
                  <SelectItem key={t.id} value={String(t.id)}>
                    {t.name} <span className="text-white/40 text-xs ml-1">({t.category})</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Subject */}
          <div>
            <Label className="text-white/50 text-xs mb-1 block">{t("crm.email.subject")}</Label>
            <Input
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder={t("crm.email.subjectPlaceholder")}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/20 text-sm"
            />
          </div>

          {/* Rich text body */}
          <div>
            <Label className="text-white/50 text-xs mb-1 block">
              {t("crm.email.message")} <span className="text-white/30">({t("crm.email.supports")})</span>
            </Label>
            <RichTextEditor
              value={body}
              onChange={setBody}
              placeholder={t("crm.email.replyPlaceholder")}
              minHeight="140px"
            />
            <p className="text-white/30 text-xs mt-1">
              {t("crm.email.placeholders")}: <code className="text-teal-400/70">{"{name}"}</code> <code className="text-teal-400/70">{"{email}"}</code> <code className="text-teal-400/70">{"{leadId}"}</code> <code className="text-teal-400/70">{"{position}"}</code> <code className="text-teal-400/70">{"{appId}"}</code>
            </p>
          </div>

          <EmailAttachmentPicker
            attachments={attachments}
            onChange={setAttachments}
            disabled={sendMutation.isPending}
            compact
          />

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowPreview(true)}
              disabled={!subject.trim() || !body.trim()}
              className="border-white/20 text-white/70 hover:text-white bg-transparent gap-1.5 text-xs"
            >
              <Eye className="w-3.5 h-3.5" /> {t("crm.email.previewAction")}
            </Button>
            <Button
              size="sm"
              onClick={handleSend}
              disabled={sendMutation.isPending || !subject.trim() || !body.trim()}
              className="bg-teal-600 hover:bg-teal-700 text-white gap-1.5 text-xs"
            >
              <Send className="w-3.5 h-3.5" />
              {sendMutation.isPending ? t("crm.email.sending") : t("crm.email.send")}
            </Button>
          </div>

          {/* Sent email history */}
          {logs && logs.length > 0 && (
            <div className="mt-2 pt-3 border-t border-white/10">
              <div className="text-white/40 text-xs uppercase tracking-wider mb-2">{t("crm.email.history")}</div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {logs.map(log => (
                  <div key={log.id} className={`rounded-lg p-2.5 text-xs border ${log.status === "sent" ? "bg-green-900/10 border-green-500/20" : "bg-red-900/10 border-red-500/20"}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white/80 font-medium truncate">{log.subject}</span>
                      <span className={`ml-2 shrink-0 ${log.status === "sent" ? "text-green-400" : "text-red-400"}`}>{log.status}</span>
                    </div>
                    <div className="text-white/40">{new Date(log.sentAt).toLocaleString(language === "es" ? "es-MX" : "en-US")} · {language === "es" ? "por" : "by"} {log.sentBy}</div>
                    {log.templateName && <div className="text-teal-400/60">{t("crm.email.template")}: {log.templateName}</div>}
                    {log.cc && <div className="text-white/40">CC: {log.cc}</div>}
                    {log.attachments && <div className="flex items-center gap-1 text-white/40"><Paperclip className="h-3 w-3" /> Attachment metadata recorded</div>}
                    {log.errorMessage && <div className="text-red-400/70 mt-1">{log.errorMessage}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Preview modal */}
      {showPreview && (
        <EmailPreviewModal
          subject={previewSubject}
          body={previewBody}
          toEmail={toEmail}
          toName={toName}
          cc={cc || undefined}
          bcc={bcc || undefined}
          attachments={attachments}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
}

// ─── Email Templates Panel ────────────────────────────────────────────────────
type TemplateCategory = "admissions" | "staff" | "general";

function EmailTemplatesPanel() {
  const { language, t } = useLanguage();
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategory | "all">("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", subject: "", body: "", category: "general" as TemplateCategory });
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState<{ subject: string; body: string } | null>(null);
  const utils = trpc.useUtils();

  const { data: templates, isLoading } = trpc.emailTemplates.list.all.useQuery(undefined, { retry: false });

  const createMutation = trpc.emailTemplates.create.useMutation({
    onSuccess: () => { utils.emailTemplates.list.all.invalidate(); resetForm(); toast.success(t("crm.templates.created")); },
    onError: (e) => toast.error(e.message),
  });
  const updateMutation = trpc.emailTemplates.update.useMutation({
    onSuccess: () => { utils.emailTemplates.list.all.invalidate(); resetForm(); toast.success(t("crm.templates.updated")); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.emailTemplates.delete.useMutation({
    onSuccess: () => { utils.emailTemplates.list.all.invalidate(); toast.success(t("crm.templates.deleted")); },
    onError: (e) => toast.error(e.message),
  });

  const resetForm = () => { setForm({ name: "", subject: "", body: "", category: "general" }); setEditingId(null); setShowForm(false); };

  const handleEdit = (t: { id: number; name: string; subject: string; body: string; category: TemplateCategory }) => {
    setForm({ name: t.name, subject: t.subject, body: t.body, category: t.category });
    setEditingId(t.id);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.subject.trim() || !form.body.trim()) { toast.error(t("crm.templates.required")); return; }
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...form });
    } else {
      createMutation.mutate(form);
    }
  };

  const filtered = templates?.filter(t => categoryFilter === "all" || t.category === categoryFilter) ?? [];
  const CATS: { value: TemplateCategory | "all"; label: string }[] = [
    { value: "all", label: t("crm.templates.all") },
    { value: "admissions", label: t("crm.templates.admissions") },
    { value: "staff", label: t("crm.templates.staff") },
    { value: "general", label: t("crm.templates.general") },
  ];

  return (
    <div className="px-6 pb-6 max-w-5xl mx-auto">
      <Card className="bg-white/5 border-white/10">
        <CardHeader className="px-6 pt-6 pb-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <CardTitle className="text-white text-xl font-black flex items-center gap-2">
                <Mail className="w-5 h-5 text-teal-400" /> {t("crm.templates.title")}
              </CardTitle>
              <CardDescription className="text-white/50 mt-1">
                {t("crm.templates.description")} <code className="text-teal-400/80">{"{name}"}</code>, <code className="text-teal-400/80">{"{email}"}</code>, <code className="text-teal-400/80">{"{leadId}"}</code>, <code className="text-teal-400/80">{"{position}"}</code>, <code className="text-teal-400/80">{"{appId}"}</code>.
              </CardDescription>
            </div>
            <Button onClick={() => { resetForm(); setShowForm(true); }} className="bg-teal-600 hover:bg-teal-700 text-white gap-1.5 text-sm">
              <Plus className="w-4 h-4" /> {t("crm.templates.new")}
            </Button>
          </div>
          {/* Category filter */}
          <div className="flex gap-2 mt-4 flex-wrap">
            {CATS.map(c => (
              <button
                key={c.value}
                onClick={() => setCategoryFilter(c.value)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${categoryFilter === c.value ? "bg-teal-600 text-white" : "bg-white/10 text-white/50 hover:text-white"}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="px-6 pb-6 space-y-4">
          {/* Create/Edit form */}
          {showForm && (
            <div className="bg-slate-700/50 border border-white/10 rounded-xl p-5 space-y-4">
              <h3 className="text-white font-bold text-sm">{editingId ? t("crm.templates.edit") : t("crm.templates.new")}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-white/60 text-xs mb-1 block">{t("crm.templates.name")}</Label>
                  <Input
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder={t("crm.templates.namePlaceholder")}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/20 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-white/60 text-xs mb-1 block">{t("crm.templates.category")}</Label>
                  <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v as TemplateCategory }))}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admissions">{t("crm.templates.admissions")}</SelectItem>
                      <SelectItem value="staff">{t("crm.templates.staff")}</SelectItem>
                      <SelectItem value="general">{t("crm.templates.general")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-white/60 text-xs mb-1 block">{t("crm.templates.subject")}</Label>
                <Input
                  value={form.subject}
                  onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                  placeholder={t("crm.templates.subjectPlaceholder")}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/20 text-sm"
                />
              </div>
              <div>
                <Label className="text-white/60 text-xs mb-1 block">
                  {t("crm.templates.body")} <span className="text-white/30">({t("crm.templates.supports")})</span>
                </Label>
                <RichTextEditor
                  value={form.body}
                  onChange={v => setForm(f => ({ ...f, body: v }))}
                  placeholder={t("crm.templates.bodyPlaceholder")}
                  minHeight="180px"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowPreview({ subject: form.subject, body: form.body })}
                  disabled={!form.subject || !form.body}
                  className="border-white/20 text-white/70 hover:text-white bg-transparent gap-1.5 text-xs"
                >
                  <Eye className="w-3.5 h-3.5" /> {t("crm.email.previewAction")}
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="bg-teal-600 hover:bg-teal-700 text-white gap-1.5 text-xs"
                >
                  {editingId ? t("crm.templates.saveChanges") : t("crm.templates.create")}
                </Button>
                <Button size="sm" variant="outline" onClick={resetForm} className="border-white/20 text-white/50 hover:text-white bg-transparent text-xs">
                  {t("crm.cancel")}
                </Button>
              </div>
            </div>
          )}

          {/* Template list */}
          {isLoading && <div className="text-white/40 text-center py-8">{t("crm.templates.loading")}</div>}
          {!isLoading && filtered.length === 0 && (
            <div className="text-center py-12 text-white/30">
              <Mail className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <div className="text-sm">{t("crm.templates.none")}</div>
            </div>
          )}
          <div className="space-y-3">
            {filtered.map(template => (
              <div key={template.id} className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-white/20 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-bold text-sm">{template.name}</span>
                      <Badge className={`text-xs border ${template.category === "admissions" ? "bg-teal-600/20 text-teal-300 border-teal-500/30" : template.category === "staff" ? "bg-purple-600/20 text-purple-300 border-purple-500/30" : "bg-white/10 text-white/50 border-white/20"}`}>
                        {t(`crm.templates.${template.category}`)}
                      </Badge>
                    </div>
                    <div className="text-white/60 text-xs mb-2">{t("crm.templates.subjectMeta")}: {template.subject}</div>
                    <div
                      className="text-white/40 text-xs line-clamp-2 prose prose-invert prose-xs max-w-none"
                      dangerouslySetInnerHTML={{ __html: template.body }}
                    />
                    <div className="text-white/20 text-xs mt-2">{t("crm.templates.createdMeta")} {new Date(template.createdAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US")}{template.createdBy ? ` ${t("crm.templates.by")} ${template.createdBy}` : ""}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowPreview({ subject: template.subject, body: template.body })}
                      className="h-7 px-2 text-xs border-white/20 text-white/50 hover:text-white bg-transparent"
                    >
                      <Eye className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(template as { id: number; name: string; subject: string; body: string; category: TemplateCategory })}
                      className="h-7 px-2 text-xs border-white/20 text-white/50 hover:text-white bg-transparent"
                    >
                      <Edit className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { if (confirm(t("crm.templates.deleteConfirm").replace("{name}", template.name))) deleteMutation.mutate({ id: template.id }); }}
                      disabled={deleteMutation.isPending}
                      className="h-7 px-2 text-xs border-red-500/30 text-red-400 hover:bg-red-500/10 bg-transparent"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Preview modal */}
      {showPreview && (
        <EmailPreviewModal
          subject={showPreview.subject}
          body={showPreview.body}
          toEmail="preview@example.com"
          onClose={() => setShowPreview(null)}
        />
      )}
    </div>
  );
}

// ─── Track Selections Panel ────────────────────────────────────────────────
function TrackSelectionsPanel() {
  const { language, t } = useLanguage();
  const { data: selections, isLoading } = trpc.trackSelections.list.useQuery(undefined, { retry: false });

  const handleExportCSV = () => {
    if (!selections || selections.length === 0) {
      toast.error(t("crm.tracks.noData"));
      return;
    }
    const headers = ["ID", "Student Name", "Parent Name", "Parent Email", "Grade Level", "Tracks Selected", "Submitted At"];
    const rows = selections.map(s => [
      s.id,
      s.studentName,
      s.parentName,
      s.contactEmail,
      s.gradeLevel,
      [s.choice1, s.choice2, s.choice3].filter(Boolean).join("; "),
      new Date(s.submittedAt).toLocaleString(language === "es" ? "es-MX" : "en-US"),
    ]);
    const csv = [headers, ...rows].map(row => row.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `track-selections-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("crm.tracks.exported"));
  };

  return (
    <div className="px-6 pb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-xl font-black">📋 {t("crm.tracks.title")}</h2>
          <p className="text-white/50 text-sm mt-0.5">{t("crm.tracks.subtitle")}</p>
        </div>
        <Button
          onClick={handleExportCSV}
          className="bg-teal-600 hover:bg-teal-700 text-white gap-2 text-sm"
          disabled={!selections || selections.length === 0}
        >
          <FileText className="w-4 h-4" /> {t("crm.tracks.export")}
        </Button>
      </div>

      {isLoading && (
        <div className="text-white/50 text-center py-12">{t("crm.tracks.loading")}</div>
      )}

      {!isLoading && (!selections || selections.length === 0) && (
        <div className="text-center py-16 text-white/40">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <div className="text-lg font-semibold">{t("crm.tracks.none")}</div>
          <div className="text-sm mt-1">{t("crm.tracks.noneBody")}</div>
          <div className="mt-4">
            <a
              href="/track-selection"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-teal-400 hover:text-teal-300 text-sm underline underline-offset-2"
            >
              {t("crm.tracks.open")} ↗
            </a>
          </div>
        </div>
      )}

      {!isLoading && selections && selections.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="text-left px-4 py-3 text-white/60 font-semibold">{t("crm.tracks.student")}</th>
                <th className="text-left px-4 py-3 text-white/60 font-semibold">{t("crm.parent")}</th>
                <th className="text-left px-4 py-3 text-white/60 font-semibold">{t("crm.tracks.grade")}</th>
                <th className="text-left px-4 py-3 text-white/60 font-semibold">{t("crm.tracks.selected")}</th>
                <th className="text-left px-4 py-3 text-white/60 font-semibold">{t("crm.tracks.submitted")}</th>
              </tr>
            </thead>
            <tbody>
              {selections.map((s, i) => (
                <tr key={s.id} className={`border-b border-white/5 ${i % 2 === 0 ? "bg-white/2" : "bg-transparent"} hover:bg-white/5 transition-colors`}>
                  <td className="px-4 py-3 text-white font-medium">{s.studentName}</td>
                  <td className="px-4 py-3">
                    <div className="text-white">{s.parentName}</div>
                    <div className="text-white/40 text-xs">{s.contactEmail}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className="bg-teal-600/20 text-teal-300 border-teal-500/30 text-xs">{s.gradeLevel}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {[s.choice1, s.choice2, s.choice3].filter(Boolean).map((track, ti) => (
                        <Badge key={ti} className="bg-purple-600/20 text-purple-300 border-purple-500/30 text-xs">{track}</Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-white/50 text-xs whitespace-nowrap">
                    {new Date(s.submittedAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US")} {new Date(s.submittedAt).toLocaleTimeString(language === "es" ? "es-MX" : "en-US", { hour: "2-digit", minute: "2-digit" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-3 bg-white/2 border-t border-white/10 text-white/40 text-xs">
            {selections.length} {language === "es" ? (selections.length !== 1 ? "envíos" : "envío") : (selections.length !== 1 ? "submissions" : "submission")} {t("crm.tracks.total")}
          </div>
        </div>
      )}
    </div>
  );
}


// ─── Tour Requests Panel ──────────────────────────────────────────────────────
function TourRequestsPanel() {
  const { language, t } = useLanguage();
  const { data: tours, isLoading, refetch } = trpc.visitRequests.list.useQuery(undefined, { retry: false });
  const updateStatus = trpc.visitRequests.updateStatus.useMutation({
    onSuccess: () => { refetch(); toast.success(t("crm.tours.updated")); },
    onError: () => toast.error(t("crm.tours.updateFailed")),
  });
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [editNotes, setEditNotes] = useState<Record<number, string>>({});

  const TOUR_STATUS_COLORS: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    confirmed: "bg-teal-500/20 text-teal-300 border-teal-500/30",
    completed: "bg-green-500/20 text-green-300 border-green-500/30",
    cancelled: "bg-red-500/20 text-red-300 border-red-500/30",
  };
  const statusLabel = (status: string) => t(`crm.tours.${status}`);

  const exportCSV = () => {
    if (!tours?.length) return;
    const headers = ["ID", "Parent Name", "Email", "Phone", "Student", "Age", "Preferred Date", "Time", "Visit Type", "Status", "Notes", "Lead ID", "Submitted"];
    const rows = tours.map(t => [
      t.id, t.parentName, t.email, t.phone ?? "", t.studentName ?? "", t.studentAge ?? "",
      t.preferredDate, t.preferredTime ?? "", t.visitType ?? "campus_tour",
      t.status ?? "pending", (t.questions ?? "").replace(/,/g, ";"), t.leadId ?? "",
      new Date(t.createdAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US"),
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "tour_requests.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="px-6 pb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-xl font-black">🗓️ {t("crm.tours.title")}</h2>
          <p className="text-white/50 text-sm mt-0.5">{t("crm.tours.subtitle")}</p>
        </div>
        <Button size="sm" variant="outline" onClick={exportCSV} className="border-white/20 text-white/70 hover:text-white bg-transparent gap-1.5">
          ⬇ {t("crm.tours.export")}
        </Button>
      </div>

      {isLoading && <div className="text-white/50 text-center py-12">{t("crm.tours.loading")}</div>}
      {!isLoading && (!tours || tours.length === 0) && (
        <div className="text-center py-16 text-white/40">
          <div className="text-5xl mb-3">🗓️</div>
          <div className="text-lg font-semibold">{t("crm.tours.none")}</div>
          <div className="text-sm mt-1">{t("crm.tours.noneBody")}</div>
        </div>
      )}

      {tours && tours.length > 0 && (
        <div className="space-y-3">
          {tours.map(tour => (
            <div key={tour.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
              {/* Row header */}
              <div
                className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setExpandedId(expandedId === tour.id ? null : tour.id)}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">{tour.parentName}</div>
                    <div className="text-white/50 text-xs">{tour.email}{tour.phone ? ` · ${tour.phone}` : ""}</div>
                  </div>
                  {tour.studentName && (
                    <div className="hidden sm:block text-white/60 text-sm">
                      {t("crm.tours.student")}: <span className="text-white font-medium">{tour.studentName}</span>{tour.studentAge ? `, ${t("crm.tours.age")} ${tour.studentAge}` : ""}
                    </div>
                  )}
                  <div className="hidden md:block text-white/60 text-sm">
                    📅 <span className="text-white font-medium">{tour.preferredDate}</span>
                    {tour.preferredTime ? ` ${t("crm.tours.at")} ${tour.preferredTime}` : ""}
                  </div>
                  <Badge className={`text-xs border shrink-0 ${TOUR_STATUS_COLORS[tour.status ?? "pending"] ?? TOUR_STATUS_COLORS.pending}`}>
                    {statusLabel(tour.status ?? "pending")}
                  </Badge>
                </div>
                <ChevronDown className={`w-4 h-4 text-white/40 shrink-0 ml-3 transition-transform ${expandedId === tour.id ? "rotate-180" : ""}`} />
              </div>

              {/* Expanded detail */}
              {expandedId === tour.id && (
                <div className="border-t border-white/10 px-5 py-4 bg-white/3 space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div><div className="text-white/40 text-xs mb-1">{t("crm.tours.visitType")}</div><div className="text-white capitalize">{(tour.visitType ?? "campus_tour").replace("_", " ")}</div></div>
                    <div><div className="text-white/40 text-xs mb-1">{t("crm.tours.preferredDate")}</div><div className="text-white">{tour.preferredDate}</div></div>
                    <div><div className="text-white/40 text-xs mb-1">{t("crm.tours.preferredTime")}</div><div className="text-white">{tour.preferredTime ?? t("crm.tours.notSpecified")}</div></div>
                    <div><div className="text-white/40 text-xs mb-1">Lead ID</div><div className="text-white font-mono text-xs">{tour.leadId ?? "—"}</div></div>
                  </div>
                  {tour.questions && (
                    <div>
                      <div className="text-white/40 text-xs mb-1">{t("crm.tours.questions")}</div>
                      <div className="text-white/80 text-sm bg-white/5 rounded-lg p-3">{tour.questions}</div>
                    </div>
                  )}
                  {/* Status update */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="text-white/50 text-sm font-medium">{t("crm.tours.updateStatus")}:</div>
                    {["pending", "confirmed", "completed", "cancelled"].map(s => (
                      <button
                        key={s}
                        onClick={() => updateStatus.mutate({ id: tour.id, status: s })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          (tour.status ?? "pending") === s
                            ? (TOUR_STATUS_COLORS[s] ?? "bg-white/10 text-white border-white/20")
                            : "bg-white/5 text-white/50 border-white/10 hover:text-white hover:border-white/30"
                        }`}
                      >
                        {statusLabel(s)}
                      </button>
                    ))}
                  </div>
                  {/* Add/edit notes */}
                  <div className="flex gap-2">
                    <Input
                      value={editNotes[tour.id] ?? ""}
                      onChange={e => setEditNotes(prev => ({ ...prev, [tour.id]: e.target.value }))}
                      placeholder={t("crm.tours.addNotes")}
                      className="bg-white/5 border-white/10 text-white placeholder:text-white/30 text-sm flex-1"
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        if (editNotes[tour.id]) {
                          updateStatus.mutate({ id: tour.id, status: tour.status ?? "pending", notes: editNotes[tour.id] });
                          setEditNotes(prev => ({ ...prev, [tour.id]: "" }));
                        }
                      }}
                      className="bg-teal-600 hover:bg-teal-700 text-white"
                    >
                      {t("crm.tours.saveNote")}
                    </Button>
                  </div>
                  <div className="text-white/30 text-xs">{t("crm.tours.submitted")} {new Date(tour.createdAt).toLocaleString(language === "es" ? "es-MX" : "en-US")}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
