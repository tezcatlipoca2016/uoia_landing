import CMSLayout from "@/components/CMSLayout";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { Save, Settings, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

// Default settings to seed if none exist
const DEFAULT_SETTINGS = [
  // Contact
  { key: "contact_email", value: "info@universaloneacademy.com", label: "Contact Email", group: "contact" },
  { key: "contact_phone", value: "+52 999 000 0000", label: "Phone Number", group: "contact" },
  { key: "contact_address", value: "Mérida, Yucatán, Mexico", label: "Campus Address", group: "contact" },
  { key: "contact_hours", value: "Monday–Friday, 8:00 AM – 4:00 PM CST", label: "Office Hours", group: "contact" },
  // Social
  { key: "social_instagram", value: "https://www.instagram.com/uone.international.academy/", label: "Instagram URL", group: "social" },
  { key: "social_facebook", value: "https://www.facebook.com/universaloneacademy", label: "Facebook URL", group: "social" },
  { key: "social_youtube", value: "https://www.youtube.com/@universalonemerida", label: "YouTube URL", group: "social" },
  { key: "social_tiktok", value: "https://www.tiktok.com/@universaloneacademy", label: "TikTok URL", group: "social" },
  // Pricing
  { key: "price_usd", value: "1500", label: "Tuition USD ($)", group: "pricing" },
  { key: "price_eur", value: "1500", label: "Tuition EUR (€)", group: "pricing" },
  { key: "price_gbp", value: "1500", label: "Tuition GBP (£)", group: "pricing" },
  { key: "price_mxn", value: "26000", label: "Tuition MXN ($)", group: "pricing" },
  // General
  { key: "site_name", value: "Universal One International Academy", label: "Site Name", group: "general" },
  { key: "site_tagline", value: "STEAM · Polyglot · Athletic · Solarpunk", label: "Site Tagline", group: "general" },
  { key: "enrollment_open", value: "true", label: "Enrollment Open", group: "general" },
];

const GROUP_LABELS: Record<string, string> = {
  general: "General",
  contact: "Contact Information",
  social: "Social Media Links",
  pricing: "Program Pricing",
};

const GROUP_ICONS: Record<string, string> = {
  general: "🌐",
  contact: "📞",
  social: "📱",
  pricing: "💰",
};

export default function CMSSiteSettings() {
  const [localValues, setLocalValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newSetting, setNewSetting] = useState({ key: "", value: "", label: "", group: "general" });

  const utils = trpc.useUtils();
  const { data: settings, isLoading } = trpc.cms.settings.list.useQuery();

  const upsertMutation = trpc.cms.settings.upsert.useMutation({
    onSuccess: () => utils.cms.settings.list.invalidate(),
    onError: (err) => toast.error(err.message),
  });

  const upsertManyMutation = trpc.cms.settings.upsertMany.useMutation({
    onSuccess: () => {
      toast.success("Default settings seeded!");
      utils.cms.settings.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  // Build lookup from DB
  const dbValues: Record<string, { value: string; label: string; group: string }> = {};
  (settings ?? []).forEach(s => {
    dbValues[s.key] = { value: s.value, label: s.label ?? s.key, group: s.group ?? "general" };
  });

  const getValue = (key: string, fallback = "") =>
    localValues[key] !== undefined ? localValues[key] : (dbValues[key]?.value ?? fallback);

  const setValue = (key: string, value: string) =>
    setLocalValues(prev => ({ ...prev, [key]: value }));

  const saveField = async (key: string, label: string, group: string) => {
    const value = getValue(key);
    setSaving(key);
    try {
      await upsertMutation.mutateAsync({ key, value, label, group });
      toast.success("Saved!");
    } finally {
      setSaving(null);
    }
  };

  const handleAddSetting = async () => {
    if (!newSetting.key.trim()) {
      toast.error("Key is required");
      return;
    }
    await upsertMutation.mutateAsync({
      key: newSetting.key.trim().toLowerCase().replace(/\s+/g, "_"),
      value: newSetting.value,
      label: newSetting.label || newSetting.key,
      group: newSetting.group,
    });
    toast.success("Setting added!");
    utils.cms.settings.list.invalidate();
    setShowAddDialog(false);
    setNewSetting({ key: "", value: "", label: "", group: "general" });
  };

  const seedDefaults = () => {
    upsertManyMutation.mutate(DEFAULT_SETTINGS);
  };

  // Group settings
  const allSettings = settings ?? [];
  const groups = Array.from(new Set(allSettings.map(s => s.group ?? "general")));
  const allGroups = Array.from(new Set([...groups, ...DEFAULT_SETTINGS.map(s => s.group)]));

  // Build grouped view: merge DB settings with defaults
  const groupedSettings: Record<string, { key: string; label: string; group: string }[]> = {};
  for (const group of allGroups) {
    const dbInGroup = allSettings.filter(s => (s.group ?? "general") === group).map(s => ({
      key: s.key,
      label: s.label ?? s.key,
      group: s.group ?? "general",
    }));
    const defaultsInGroup = DEFAULT_SETTINGS.filter(s => s.group === group && !dbInGroup.find(d => d.key === s.key)).map(s => ({
      key: s.key,
      label: s.label,
      group: s.group,
    }));
    groupedSettings[group] = [...dbInGroup, ...defaultsInGroup];
  }

  return (
    <CMSLayout>
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Site Settings</h1>
            <p className="text-slate-500 text-sm mt-1">Manage contact info, social links, pricing, and global settings.</p>
          </div>
          <div className="flex gap-2">
            {(settings?.length ?? 0) === 0 && (
              <Button
                variant="outline"
                onClick={seedDefaults}
                disabled={upsertManyMutation.isPending}
                className="gap-2 border-slate-200"
              >
                <RefreshCw className="w-4 h-4" />
                Seed Defaults
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => setShowAddDialog(true)}
              className="gap-2 border-slate-200"
            >
              <Plus className="w-4 h-4" />
              Add Setting
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedSettings).map(([group, fields]) => (
              <Card key={group} className="border-slate-200">
                <CardHeader className="py-3 px-4 border-b border-slate-100">
                  <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <span>{GROUP_ICONS[group] ?? "⚙️"}</span>
                    {GROUP_LABELS[group] ?? group}
                    <Badge variant="outline" className="text-xs border-slate-200 text-slate-400 ml-auto">
                      {fields.length} {fields.length === 1 ? "setting" : "settings"}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4 pb-4 px-4">
                  <div className="space-y-4">
                    {fields.map((field) => {
                      const currentValue = getValue(field.key, DEFAULT_SETTINGS.find(d => d.key === field.key)?.value ?? "");
                      const dbValue = dbValues[field.key]?.value;
                      const isDirty = localValues[field.key] !== undefined && localValues[field.key] !== (dbValue ?? "");
                      return (
                        <div key={field.key} className="flex items-center gap-3">
                          <div className="flex-1 min-w-0">
                            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">{field.label}</Label>
                            <Input
                              value={currentValue}
                              onChange={(e) => setValue(field.key, e.target.value)}
                              className="border-slate-200 text-sm"
                              placeholder={`Enter ${field.label.toLowerCase()}...`}
                            />
                            {!dbValue && (
                              <p className="text-xs text-amber-500 mt-1">Not saved yet — click Save to persist</p>
                            )}
                          </div>
                          <Button
                            size="sm"
                            onClick={() => saveField(field.key, field.label, field.group)}
                            disabled={saving === field.key || (!isDirty && !!dbValue)}
                            className={`mt-5 shrink-0 gap-1.5 ${isDirty || !dbValue ? "bg-teal-600 hover:bg-teal-700 text-white" : "bg-slate-100 text-slate-400"}`}
                          >
                            <Save className="w-3.5 h-3.5" />
                            {saving === field.key ? "Saving..." : "Save"}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}

            {Object.keys(groupedSettings).length === 0 && (
              <Card className="border-slate-200">
                <CardContent className="py-16 text-center">
                  <Settings className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium">No settings configured yet</p>
                  <p className="text-slate-400 text-sm mt-1">Seed the default settings to get started quickly.</p>
                  <Button onClick={seedDefaults} size="sm" className="mt-4 bg-teal-600 hover:bg-teal-700 text-white">
                    <RefreshCw className="w-3.5 h-3.5 mr-1" />
                    Seed Default Settings
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Add Setting Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Custom Setting</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">Setting Key *</Label>
                <Input
                  value={newSetting.key}
                  onChange={(e) => setNewSetting(s => ({ ...s, key: e.target.value }))}
                  placeholder="e.g. enrollment_deadline"
                  className="border-slate-200"
                />
                <p className="text-xs text-slate-400 mt-1">Lowercase, underscores only. Used in code to reference this setting.</p>
              </div>
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">Display Label</Label>
                <Input
                  value={newSetting.label}
                  onChange={(e) => setNewSetting(s => ({ ...s, label: e.target.value }))}
                  placeholder="e.g. Enrollment Deadline"
                  className="border-slate-200"
                />
              </div>
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">Group</Label>
                <Select value={newSetting.group} onValueChange={(v) => setNewSetting(s => ({ ...s, group: v }))}>
                  <SelectTrigger className="border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="contact">Contact</SelectItem>
                    <SelectItem value="social">Social</SelectItem>
                    <SelectItem value="pricing">Pricing</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">Value</Label>
                <Input
                  value={newSetting.value}
                  onChange={(e) => setNewSetting(s => ({ ...s, value: e.target.value }))}
                  placeholder="Setting value..."
                  className="border-slate-200"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
              <Button onClick={handleAddSetting} className="bg-teal-600 hover:bg-teal-700 text-white">
                Add Setting
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </CMSLayout>
  );
}
