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

type StaffRole = "admin" | "staff" | "admissions" | "content";

const ROLE_COLORS: Record<StaffRole, string> = {
  admin: "border-red-200 text-red-700 bg-red-50",
  staff: "border-blue-200 text-blue-700 bg-blue-50",
  admissions: "border-purple-200 text-purple-700 bg-purple-50",
  content: "border-teal-200 text-teal-700 bg-teal-50",
};

const CAMPUSES = ["Mérida", "Dallas", "Denver", "Vienna", "Remote"];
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
  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<StaffForm>(defaultForm);

  const utils = trpc.useUtils();
  const { data: staffList, isLoading } = trpc.cms.staff.list.useQuery();

  const createMutation = trpc.cms.staff.create.useMutation({
    onSuccess: () => {
      toast.success("Staff member added");
      utils.cms.staff.list.invalidate();
      setShowDialog(false);
      setForm(defaultForm);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.cms.staff.update.useMutation({
    onSuccess: () => {
      toast.success("Staff member updated");
      utils.cms.staff.list.invalidate();
      setShowDialog(false);
      setEditingId(null);
      setForm(defaultForm);
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = trpc.cms.staff.delete.useMutation({
    onSuccess: () => {
      toast.success("Staff member removed");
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
      toast.error("Name and email are required");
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

  return (
    <CMSLayout>
      <div className="p-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Staff Management</h1>
            <p className="text-slate-500 text-sm mt-1">Manage team members, roles, and access levels.</p>
          </div>
          <Button onClick={openNew} className="bg-teal-600 hover:bg-teal-700 text-white gap-2">
            <Plus className="w-4 h-4" />
            Add Staff Member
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
                  {role}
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
              <p className="text-slate-500 font-medium">No staff members yet</p>
              <Button onClick={openNew} size="sm" className="mt-4 bg-teal-600 hover:bg-teal-700 text-white">
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add First Staff Member
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Active Staff */}
            {activeStaff.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
                  Active ({activeStaff.length})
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
                                {member.role}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {member.email}
                              {member.department && ` · ${member.department}`}
                              {member.campus && ` · ${member.campus}`}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-slate-400 hover:text-amber-600"
                              title="Deactivate"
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
                  Inactive ({inactiveStaff.length})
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
                                inactive
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">{member.email}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-slate-400 hover:text-emerald-600"
                              title="Reactivate"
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
              <DialogTitle>{editingId ? "Edit Staff Member" : "Add Staff Member"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Label className="text-xs text-slate-500 mb-1.5 block">Full Name *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Jane Smith"
                    className="border-slate-200"
                  />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs text-slate-500 mb-1.5 block">Email *</Label>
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
                  <Label className="text-xs text-slate-500 mb-1.5 block">Role</Label>
                  <Select value={form.role} onValueChange={(v) => setForm(f => ({ ...f, role: v as StaffRole }))}>
                    <SelectTrigger className="border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="admissions">Admissions</SelectItem>
                      <SelectItem value="content">Content</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-slate-500 mb-1.5 block">Campus</Label>
                  <Select value={form.campus} onValueChange={(v) => setForm(f => ({ ...f, campus: v }))}>
                    <SelectTrigger className="border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CAMPUSES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label className="text-xs text-slate-500 mb-1.5 block">Department</Label>
                  <Select value={form.department} onValueChange={(v) => setForm(f => ({ ...f, department: v }))}>
                    <SelectTrigger className="border-slate-200">
                      <SelectValue placeholder="Select department..." />
                    </SelectTrigger>
                    <SelectContent>
                      {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label className="text-xs text-slate-500 mb-1.5 block">Notes</Label>
                  <Textarea
                    value={form.notes}
                    onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="Optional notes about this staff member..."
                    rows={2}
                    className="border-slate-200 resize-none text-sm"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-teal-600 hover:bg-teal-700 text-white"
              >
                {editingId ? "Save Changes" : "Add Staff Member"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirm */}
        <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove this staff member?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove the staff member from the system. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={() => deleteId && deleteMutation.mutate({ id: deleteId })}
              >
                Remove
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </CMSLayout>
  );
}
