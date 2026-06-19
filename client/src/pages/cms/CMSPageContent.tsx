import CMSLayout from "@/components/CMSLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Save, Layers, Plus, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";

const PAGES = [
  { value: "home", label: "Home Page" },
  { value: "about", label: "About Page" },
  { value: "athletics", label: "Athletics Page" },
  { value: "contact", label: "Contact Page" },
  { value: "apply", label: "Apply / Admissions Page" },
];

const PAGE_SECTIONS: Record<string, { section: string; keys: { key: string; label: string; multiline?: boolean }[] }[]> = {
  home: [
    {
      section: "hero",
      keys: [
        { key: "headline", label: "Hero Headline" },
        { key: "subheadline", label: "Hero Subheadline", multiline: true },
        { key: "cta_primary", label: "Primary CTA Button Text" },
        { key: "cta_secondary", label: "Secondary CTA Button Text" },
      ],
    },
    {
      section: "philosophy",
      keys: [
        { key: "title", label: "Philosophy Section Title" },
        { key: "body", label: "Philosophy Body Text", multiline: true },
      ],
    },
    {
      section: "steam",
      keys: [
        { key: "title", label: "STEAM Section Title" },
        { key: "description", label: "STEAM Description", multiline: true },
      ],
    },
  ],
  about: [
    {
      section: "mission",
      keys: [
        { key: "title", label: "Mission Title" },
        { key: "body", label: "Mission Statement", multiline: true },
      ],
    },
    {
      section: "vision",
      keys: [
        { key: "title", label: "Vision Title" },
        { key: "body", label: "Vision Statement", multiline: true },
      ],
    },
  ],
  athletics: [
    {
      section: "hero",
      keys: [
        { key: "headline", label: "Athletics Hero Headline" },
        { key: "subheadline", label: "Athletics Subheadline", multiline: true },
      ],
    },
    {
      section: "program",
      keys: [
        { key: "title", label: "Program Title" },
        { key: "description", label: "Program Description", multiline: true },
      ],
    },
  ],
  contact: [
    {
      section: "info",
      keys: [
        { key: "address", label: "Campus Address", multiline: true },
        { key: "phone", label: "Phone Number" },
        { key: "email", label: "Contact Email" },
        { key: "hours", label: "Office Hours" },
      ],
    },
  ],
  apply: [
    {
      section: "hero",
      keys: [
        { key: "headline", label: "Apply Page Headline" },
        { key: "subheadline", label: "Apply Page Subheadline", multiline: true },
      ],
    },
    {
      section: "requirements",
      keys: [
        { key: "title", label: "Requirements Section Title" },
        { key: "body", label: "Requirements Text", multiline: true },
      ],
    },
  ],
};

export default function CMSPageContent() {
  const [selectedPage, setSelectedPage] = useState("home");
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(["hero"]));
  const [localValues, setLocalValues] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newEntry, setNewEntry] = useState({ section: "", key: "", value: "" });

  const utils = trpc.useUtils();
  const { data: pageData, isLoading } = trpc.cms.pageContent.getPage.useQuery({ page: selectedPage });

  const upsertMutation = trpc.cms.pageContent.upsert.useMutation({
    onSuccess: () => {
      utils.cms.pageContent.getPage.invalidate({ page: selectedPage });
    },
    onError: (err) => toast.error(err.message),
  });

  // Build a lookup map from DB data
  const dbValues: Record<string, string> = {};
  (pageData ?? []).forEach((row) => {
    dbValues[`${row.section}:${row.key}`] = row.value;
  });

  const getValue = (section: string, key: string) => {
    const mapKey = `${section}:${key}`;
    return localValues[mapKey] ?? dbValues[mapKey] ?? "";
  };

  const setValue = (section: string, key: string, value: string) => {
    const mapKey = `${section}:${key}`;
    setLocalValues(prev => ({ ...prev, [mapKey]: value }));
  };

  const saveField = async (section: string, key: string) => {
    const mapKey = `${section}:${key}`;
    const value = localValues[mapKey] ?? dbValues[mapKey] ?? "";
    setSavingKey(mapKey);
    try {
      await upsertMutation.mutateAsync({ page: selectedPage, section, key, value });
      toast.success("Saved!");
    } finally {
      setSavingKey(null);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) next.delete(section);
      else next.add(section);
      return next;
    });
  };

  const handleAddCustom = async () => {
    if (!newEntry.section.trim() || !newEntry.key.trim()) {
      toast.error("Section and key are required");
      return;
    }
    await upsertMutation.mutateAsync({
      page: selectedPage,
      section: newEntry.section.trim(),
      key: newEntry.key.trim(),
      value: newEntry.value,
    });
    toast.success("Content block added!");
    utils.cms.pageContent.getPage.invalidate({ page: selectedPage });
    setShowAddDialog(false);
    setNewEntry({ section: "", key: "", value: "" });
  };

  const sections = PAGE_SECTIONS[selectedPage] ?? [];

  // Also show any custom DB entries not in the predefined sections
  const customEntries = (pageData ?? []).filter(row => {
    const predefined = sections.flatMap(s => s.keys.map(k => `${s.section}:${k.key}`));
    return !predefined.includes(`${row.section}:${row.key}`);
  });

  return (
    <CMSLayout>
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Page Content</h1>
            <p className="text-slate-500 text-sm mt-1">Edit text blocks and content sections across your pages.</p>
          </div>
          <Button
            variant="outline"
            onClick={() => setShowAddDialog(true)}
            className="gap-2 border-slate-200"
          >
            <Plus className="w-4 h-4" />
            Add Custom Block
          </Button>
        </div>

        {/* Page Selector */}
        <div className="mb-6">
          <Label className="text-xs text-slate-500 mb-2 block">Select Page to Edit</Label>
          <Select value={selectedPage} onValueChange={(v) => { setSelectedPage(v); setLocalValues({}); }}>
            <SelectTrigger className="w-64 border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Predefined sections */}
            {sections.map((sec) => (
              <Card key={sec.section} className="border-slate-200">
                <CardHeader
                  className="py-3 px-4 cursor-pointer hover:bg-slate-50 transition-colors rounded-t-xl"
                  onClick={() => toggleSection(sec.section)}
                >
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold text-slate-700 capitalize flex items-center gap-2">
                      <Layers className="w-4 h-4 text-teal-500" />
                      {sec.section.replace(/_/g, " ")} Section
                    </CardTitle>
                    {expandedSections.has(sec.section) ? (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </CardHeader>
                {expandedSections.has(sec.section) && (
                  <CardContent className="pt-0 pb-4 px-4 space-y-4">
                    {sec.keys.map((field) => {
                      const mapKey = `${sec.section}:${field.key}`;
                      const isDirty = localValues[mapKey] !== undefined && localValues[mapKey] !== (dbValues[mapKey] ?? "");
                      return (
                        <div key={field.key}>
                          <div className="flex items-center justify-between mb-1.5">
                            <Label className="text-xs font-medium text-slate-600">{field.label}</Label>
                            {isDirty && (
                              <Button
                                size="sm"
                                onClick={() => saveField(sec.section, field.key)}
                                disabled={savingKey === mapKey}
                                className="h-6 text-xs bg-teal-600 hover:bg-teal-700 text-white gap-1"
                              >
                                <Save className="w-3 h-3" />
                                Save
                              </Button>
                            )}
                          </div>
                          {field.multiline ? (
                            <Textarea
                              value={getValue(sec.section, field.key)}
                              onChange={(e) => setValue(sec.section, field.key, e.target.value)}
                              rows={3}
                              className="border-slate-200 text-sm resize-none"
                              placeholder={`Enter ${field.label.toLowerCase()}...`}
                            />
                          ) : (
                            <Input
                              value={getValue(sec.section, field.key)}
                              onChange={(e) => setValue(sec.section, field.key, e.target.value)}
                              className="border-slate-200 text-sm"
                              placeholder={`Enter ${field.label.toLowerCase()}...`}
                            />
                          )}
                          {dbValues[mapKey] && (
                            <p className="text-xs text-slate-400 mt-1">
                              Current: <span className="text-slate-500 italic">{dbValues[mapKey].substring(0, 80)}{dbValues[mapKey].length > 80 ? "..." : ""}</span>
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </CardContent>
                )}
              </Card>
            ))}

            {/* Custom entries from DB */}
            {customEntries.length > 0 && (
              <Card className="border-slate-200">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-purple-500" />
                    Custom Content Blocks ({customEntries.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 pb-4 px-4 space-y-3">
                  {customEntries.map((row) => (
                    <div key={`${row.section}:${row.key}`} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-mono text-purple-600 bg-purple-50 px-2 py-0.5 rounded">{row.section}</span>
                        <span className="text-xs text-slate-400">/</span>
                        <span className="text-xs font-mono text-slate-600">{row.key}</span>
                      </div>
                      <p className="text-sm text-slate-700">{row.value}</p>
                      <p className="text-xs text-slate-400 mt-1">Updated by {row.updatedBy} · {new Date(row.updatedAt).toLocaleDateString()}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {sections.length === 0 && customEntries.length === 0 && (
              <Card className="border-slate-200">
                <CardContent className="py-12 text-center">
                  <Layers className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium">No content blocks yet</p>
                  <p className="text-slate-400 text-sm mt-1">Add custom content blocks to manage this page's text.</p>
                  <Button onClick={() => setShowAddDialog(true)} size="sm" className="mt-4 bg-teal-600 hover:bg-teal-700 text-white">
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Add Content Block
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Add Custom Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Custom Content Block</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">Section Name</Label>
                <Input
                  value={newEntry.section}
                  onChange={(e) => setNewEntry(n => ({ ...n, section: e.target.value }))}
                  placeholder="e.g. hero, footer, cta"
                  className="border-slate-200"
                />
              </div>
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">Key</Label>
                <Input
                  value={newEntry.key}
                  onChange={(e) => setNewEntry(n => ({ ...n, key: e.target.value }))}
                  placeholder="e.g. title, body, button_text"
                  className="border-slate-200"
                />
              </div>
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">Value</Label>
                <Textarea
                  value={newEntry.value}
                  onChange={(e) => setNewEntry(n => ({ ...n, value: e.target.value }))}
                  placeholder="Enter the content..."
                  rows={3}
                  className="border-slate-200 resize-none"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
              <Button onClick={handleAddCustom} className="bg-teal-600 hover:bg-teal-700 text-white">
                Add Block
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </CMSLayout>
  );
}
