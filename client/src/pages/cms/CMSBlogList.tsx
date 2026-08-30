import CMSLayout from "@/components/CMSLayout";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { useState } from "react";
import { Plus, Search, FileText, Trash2, Edit, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

type StatusFilter = "all" | "draft" | "published" | "archived";

export default function CMSBlogList() {
  const { language, t } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: posts, isLoading } = trpc.cms.blog.list.useQuery({ status: statusFilter });

  const deleteMutation = trpc.cms.blog.delete.useMutation({
    onSuccess: () => {
      toast.success(t("cms.blog.deleted"));
      utils.cms.blog.list.invalidate();
      setDeleteId(null);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateStatusMutation = trpc.cms.blog.update.useMutation({
    onSuccess: (_, vars) => {
      toast.success(vars.status === "published" ? t("cms.blog.publishedToast") : t("cms.blog.unpublishedToast"));
      utils.cms.blog.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const filtered = (posts ?? []).filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    (p.category ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (p.authorName ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const statusColors: Record<string, string> = {
    published: "border-emerald-200 text-emerald-700 bg-emerald-50",
    draft: "border-amber-200 text-amber-700 bg-amber-50",
    archived: "border-slate-200 text-slate-500 bg-slate-50",
  };

  const postStatusLabel = (status: string) => {
    if (status === "published") return t("cms.editor.published");
    if (status === "draft") return t("cms.editor.draft");
    if (status === "archived") return t("cms.editor.archived");
    return status;
  };

  const categoryLabel = (category: string | null) => category ? t(`cms.category.${category}`) : "—";

  return (
    <CMSLayout>
      <div className="p-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t("cms.blog.title")}</h1>
            <p className="text-slate-500 text-sm mt-1">{t("cms.blog.subtitle")}</p>
          </div>
          <Link href="/cms/blog/new">
            <Button className="bg-teal-600 hover:bg-teal-700 text-white gap-2">
              <Plus className="w-4 h-4" />
              {t("cms.blog.newPost")}
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-5">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder={t("cms.blog.search")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 border-slate-200"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
            <SelectTrigger className="w-36 border-slate-200">
              <SelectValue placeholder={t("cms.blog.status")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("cms.blog.filter.all")}</SelectItem>
              <SelectItem value="published">{t("cms.blog.filter.published")}</SelectItem>
              <SelectItem value="draft">{t("cms.blog.filter.draft")}</SelectItem>
              <SelectItem value="archived">{t("cms.blog.filter.archived")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Posts List */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="border-slate-200">
            <CardContent className="py-16 text-center">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">{t("cms.blog.noPosts")}</p>
              <p className="text-slate-400 text-sm mt-1">
                {search ? t("cms.blog.searchAgain") : t("cms.blog.getStarted")}
              </p>
              {!search && (
                <Link href="/cms/blog/new">
                  <Button size="sm" className="mt-4 bg-teal-600 hover:bg-teal-700 text-white">
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    {t("cms.blog.createPost")}
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((post) => (
              <Card key={post.id} className="border-slate-200 hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    {/* Cover image or placeholder */}
                    <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                      {post.coverImage ? (
                        <img src={post.coverImage} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <FileText className="w-5 h-5 text-slate-400" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold text-slate-900 truncate">{post.title}</h3>
                        <Badge variant="outline" className={`text-xs shrink-0 ${statusColors[post.status] ?? ""}`}>
                          {postStatusLabel(post.status)}
                        </Badge>
                        {post.category && (
                          <Badge variant="outline" className="text-xs border-slate-200 text-slate-500">
                            {categoryLabel(post.category)}
                          </Badge>
                        )}
                      </div>
                      {post.excerpt && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-1">{post.excerpt}</p>
                      )}
                      <p className="text-xs text-slate-400 mt-1">
                        {t("cms.blog.by")} {post.authorName || t("cms.blog.unknownAuthor")} · {new Date(post.updatedAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US")}
                        {post.publishedAt && ` · ${t("cms.blog.publishedOn")} ${new Date(post.publishedAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US")}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {/* Toggle publish */}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-slate-400 hover:text-teal-600"
                        title={post.status === "published" ? t("cms.blog.unpublish") : t("cms.blog.publish")}
                        onClick={() =>
                          updateStatusMutation.mutate({
                            id: post.id,
                            status: post.status === "published" ? "draft" : "published",
                          })
                        }
                      >
                        {post.status === "published" ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </Button>
                      <Link href={`/cms/blog/${post.id}`}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-400 hover:text-teal-600">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-slate-400 hover:text-red-500"
                        onClick={() => setDeleteId(post.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Delete Confirm */}
        <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("cms.blog.confirmDelete")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("cms.blog.deleteDescription")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("cms.blog.cancel")}</AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={() => deleteId && deleteMutation.mutate({ id: deleteId })}
              >
                {t("cms.blog.delete")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </CMSLayout>
  );
}
