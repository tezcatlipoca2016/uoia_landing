import CMSLayout from "@/components/CMSLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Plus, Trash2, Edit, UserCheck, UserX, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

type StaffRole = "admin" | "staff" | "admissions" | "content";

const ROLE_COLORS: Record<StaffRole, string> = {
  admin: "border-red-200 text-red-700 bg-red-50",
  staff: "border-blue-200 text-blue-700 bg-blue-50",
  admissions: "border-purple-200 text-purple-700 bg-purple-50",
  content: "border-teal-200 text-teal-700 bg-teal-50",
};

const CAMPUSES = ["Mérida", "Dallas", "Denver", "Remote"];
const DEPARTMENTS = ["Administration", "Academics", "Athletics", "Admissions", "Content & Media", "Technology", "Operations"];

interface StaffForm {
  name: string;
  email: string;
  role: StaffRole;
  department: string;
  campus: string;
  notes: string;
}

const defaultForm: StaffForm = {
  name: "",
  email: "",
  role: "staff",
  department: "",
  campus: "Mérida",
  notes: "",
};

export default function CMSStaff() {
  const { t } = useLanguage();
  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<StaffForm>(defaultForm);

  const utils = trpc.useUtils();
  const { data: staffList, isLoading } = trpc.cms.staff.list.useQuery();

  const createMutation = trpc.cms.staff.create.useMutation({
    onSuccess: () => {
      toast.success(t("cms.staff.added"));
      utils.cms.staff.list.invalidate();
      setShowDialog(false);
      setForm(defaultForm);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.cms.staff.update.useMutation({
    onSuccess: () => {
      toast.success(t("cms.staff.updated"));
      utils.cms.staff.list.invalidate();
      setShowDialog(false);
      setEditingId(null);
      setForm(defaultForm);
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = trpc.cms.staff.delete.useMutation({
    onSuccess: () => {
      toast.success(t("cms.staff.removed"));
      utils.cms.staff.list.invalidate();
      setDeleteId(null);
    },
    onError: (err) => toast.error(err.message),
  });

  const toggleActive = (id: number, active: boolean) => {
    updateMutation.mutate({ id, active: !active });
  };

  const openEdit = (member: NonNullable<typeof staffList>[0]) => {
    setEditingId(member.id);
    setForm({
      name: member.name,
      email: member.email,
      role: member.role as StaffRole,
      department: member.department ?? "",
      campus: member.campus ?? "Mérida",
      notes: member.notes ?? "",
    });
    setShowDialog(true);
  };

  const openNew = () => {
    setEditingId(null);
    setForm(defaultForm);
    setShowDialog(true);
  };

  const handleSubmit = () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast.error(t("cms.staff.required"));
      return;
    }
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...form });
    } else {
      createMutation.mutate(form);
    }
  };

  const activeStaff = staffList?.filter(s => s.active) ?? [];
  const inactiveStaff = staffList?.filter(s => !s.active) ?? [];
  const roleLabel = (role: StaffRole) => t(`cms.staff.role.${role}`);
  const departmentLabel = (department: string) => {
    const key = department === "Content & Media" ? "contentMedia" : department.toLowerCase();
    return t(`cms.staff.department.${key}`);
  };
  const campusLabel = (campus: string) => campus === "Remote" ? t("cms.staff.campus.remote") : campus;

  return (
    <CMSLayout>
      <div className="p-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t("cms.staff.title")}</h1>
            <p className="text-slate-500 text-sm mt-1">{t("cms.staff.subtitle")}</p>
          </div>
          <Button onClick={openNew} className="bg-teal-600 hover:bg-teal-700 text-white gap-2">
            <Plus className="w-4 h-4" />
            {t("cms.staff.addMember")}
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {(["admin", "staff", "admissions", "content"] as StaffRole[]).map((role) => {
            const count = staffList?.filter(s => s.role === role && s.active).length ?? 0;
            return (
              <div key={role} className="bg-white border border-slate-200 rounded-xl p-3 text-center">
                <p className="text-xl font-bold text-slate-900">{count}</p>
                <Badge variant="outline" className={`text-xs mt-1 ${ROLE_COLORS[role]}`}>
                  {roleLabel(role)}
                </Badge>
              </div>
            );
          })}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        ) : staffList?.length === 0 ? (
          <Card className="border-slate-200">
            <CardContent className="py-16 text-center">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">{t("cms.staff.noStaff")}</p>
              <Button onClick={openNew} size="sm" className="mt-4 bg-teal-600 hover:bg-teal-700 text-white">
                <Plus className="w-3.5 h-3.5 mr-1" />
                {t("cms.staff.addFirst")}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Active Staff */}
            {activeStaff.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
                  {t("cms.staff.activeCount")} ({activeStaff.length})
                </h2>
                <div className="space-y-2">
                  {activeStaff.map((member) => (
                    <Card key={member.id} className="border-slate-200 hover:shadow-sm transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                            <span className="text-sm font-bold text-teal-700">
                              {member.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-slate-900">{member.name}</span>
                              <Badge variant="outline" className={`text-xs ${ROLE_COLORS[member.role as StaffRole]}`}>
                                {roleLabel(member.role as StaffRole)}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {member.email}
                              {member.department && ` · ${departmentLabel(member.department)}`}
                              {member.campus && ` · ${campusLabel(member.campus)}`}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-slate-400 hover:text-amber-600"
                              title={t("cms.staff.deactivate")}
                              onClick={() => toggleActive(member.id, member.active ?? true)}
                            >
                              <UserX className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-slate-400 hover:text-teal-600"
                              onClick={() => openEdit(member)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-slate-400 hover:text-red-500"
                              onClick={() => setDeleteId(member.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Inactive Staff */}
            {inactiveStaff.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">
                  {t("cms.staff.inactiveCount")} ({inactiveStaff.length})
                </h2>
                <div className="space-y-2 opacity-60">
                  {inactiveStaff.map((member) => (
                    <Card key={member.id} className="border-slate-200">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                            <span className="text-sm font-bold text-slate-400">
                              {member.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-slate-600">{member.name}</span>
                              <Badge variant="outline" className="text-xs border-slate-200 text-slate-400">
                                {t("cms.staff.inactive")}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">{member.email}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-slate-400 hover:text-emerald-600"
                              title={t("cms.staff.reactivate")}
                              onClick={() => toggleActive(member.id, member.active ?? false)}
                            >
                              <UserCheck className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-slate-400 hover:text-red-500"
                              onClick={() => setDeleteId(member.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Add/Edit Dialog */}
        <Dialog open={showDialog} onOpenChange={(open) => { setShowDialog(open); if (!open) { setEditingId(null); setForm(defaultForm); } }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingId ? t("cms.staff.editMember") : t("cms.staff.addMember")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Label className="text-xs text-slate-500 mb-1.5 block">{t("cms.staff.fullName")}</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Jane Smith"
                    className="border-slate-200"
                  />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs text-slate-500 mb-1.5 block">{t("cms.staff.email")} *</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="jane@universaloneacademy.com"
                    className="border-slate-200"
                    disabled={!!editingId}
                  />
                </div>
                <div>
                  <Label className="text-xs text-slate-500 mb-1.5 block">{t("cms.staff.role")}</Label>
                  <Select value={form.role} onValueChange={(v) => setForm(f => ({ ...f, role: v as StaffRole }))}>
                    <SelectTrigger className="border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">{t("cms.staff.role.admin")}</SelectItem>
                      <SelectItem value="staff">{t("cms.staff.role.staff")}</SelectItem>
                      <SelectItem value="admissions">{t("cms.staff.role.admissions")}</SelectItem>
                      <SelectItem value="content">{t("cms.staff.role.content")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-slate-500 mb-1.5 block">{t("cms.staff.campus")}</Label>
                  <Select value={form.campus} onValueChange={(v) => setForm(f => ({ ...f, campus: v }))}>
                    <SelectTrigger className="border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CAMPUSES.map(c => <SelectItem key={c} value={c}>{campusLabel(c)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label className="text-xs text-slate-500 mb-1.5 block">{t("cms.staff.department")}</Label>
                  <Select value={form.department} onValueChange={(v) => setForm(f => ({ ...f, department: v }))}>
                    <SelectTrigger className="border-slate-200">
                      <SelectValue placeholder={t("cms.staff.selectDepartment")} />
                    </SelectTrigger>
                    <SelectContent>
                      {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{departmentLabel(d)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label className="text-xs text-slate-500 mb-1.5 block">{t("cms.staff.notes")}</Label>
                  <Textarea
                    value={form.notes}
                    onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder={t("cms.staff.notesPlaceholder")}
                    rows={2}
                    className="border-slate-200 resize-none text-sm"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDialog(false)}>{t("cms.staff.cancel")}</Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-teal-600 hover:bg-teal-700 text-white"
              >
                {editingId ? t("cms.staff.saveChanges") : t("cms.staff.addMember")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirm */}
        <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("cms.staff.confirmRemove")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("cms.staff.removeDescription")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("cms.staff.cancel")}</AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={() => deleteId && deleteMutation.mutate({ id: deleteId })}
              >
                {t("cms.staff.remove")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </CMSLayout>
  );
}
