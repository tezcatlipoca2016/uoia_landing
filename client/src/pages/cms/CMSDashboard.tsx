import CMSLayout from "@/components/CMSLayout";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { FileText, Layers, Users, Settings, ArrowRight, Newspaper, TrendingUp, ImageIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";

export default function CMSDashboard() {
  const { language, t } = useLanguage();
  const { data: posts } = trpc.cms.blog.list.useQuery({ status: "all" });
  const { data: staffList } = trpc.cms.staff.list.useQuery();
  const { data: settings } = trpc.cms.settings.list.useQuery();
  const { data: admStats } = trpc.admissions.stats.useQuery();

  const publishedCount = posts?.filter(p => p.status === "published").length ?? 0;
  const draftCount = posts?.filter(p => p.status === "draft").length ?? 0;
  const totalPosts = posts?.length ?? 0;
  const recentPosts = posts?.slice(0, 5) ?? [];

  const quickLinks = [
    { icon: Newspaper, label: t("cms.dash.newPost"), href: "/cms/blog/new", color: "bg-teal-50 text-teal-700 border-teal-200" },
    { icon: Layers, label: t("cms.dash.editPages"), href: "/cms/pages", color: "bg-blue-50 text-blue-700 border-blue-200" },
    { icon: ImageIcon, label: t("cms.sidebar.media"), href: "/cms/media", color: "bg-pink-50 text-pink-700 border-pink-200" },
    { icon: Users, label: t("cms.dash.manageStaff"), href: "/cms/staff", color: "bg-purple-50 text-purple-700 border-purple-200" },
    { icon: Settings, label: t("cms.dash.siteSettings"), href: "/cms/settings", color: "bg-orange-50 text-orange-700 border-orange-200" },
  ];

  const postStatusLabel = (status: string) => {
    if (status === "published") return t("cms.editor.published");
    if (status === "draft") return t("cms.editor.draft");
    if (status === "archived") return t("cms.editor.archived");
    return status;
  };

  const admissionsStatusLabel = (status: string) => t(`crm.status.${status}`);
  const categoryLabel = (category: string | null) => category ? t(`cms.category.${category}`) : "—";

  return (
    <CMSLayout>
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">{t("cms.dash.title")}</h1>
          <p className="text-slate-500 mt-1">{t("cms.dash.subtitle")}</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center">
                  <Newspaper className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{totalPosts}</p>
                  <p className="text-xs text-slate-500">{t("cms.dash.totalPosts")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{publishedCount}</p>
                  <p className="text-xs text-slate-500">{t("cms.dash.published")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{draftCount}</p>
                  <p className="text-xs text-slate-500">{t("cms.dash.drafts")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{staffList?.length ?? 0}</p>
                  <p className="text-xs text-slate-500">{t("cms.dash.staffMembers")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <Card className="border-slate-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-slate-700">{t("cms.dash.quickActions")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                {quickLinks.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <div className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer hover:shadow-sm transition-all ${item.color}`}>
                      <item.icon className="w-4 h-4 shrink-0" />
                      <span className="text-sm font-medium">{item.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-auto" />
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Admissions Summary */}
            {admStats && (
              <Card className="border-slate-200 mt-4">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold text-slate-700">{t("cms.dash.admissionsOverview")}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">{t("cms.dash.totalApplications")}</span>
                      <span className="font-semibold text-slate-900">{admStats.total}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">{t("cms.dash.newThisWeek")}</span>
                      <span className="font-semibold text-teal-600">{admStats.recentCount}</span>
                    </div>
                    {Object.entries(admStats.byStatus).map(([status, count]) => (
                      <div key={status} className="flex justify-between text-sm">
                        <span className="text-slate-500">{admissionsStatusLabel(status)}</span>
                        <span className="font-medium text-slate-700">{count as number}</span>
                      </div>
                    ))}
                  </div>
                  <Link href="/admin">
                    <Button variant="outline" size="sm" className="w-full mt-3 text-xs">
                      {t("cms.dash.openAdmissions")}
                      <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Recent Posts */}
          <div className="lg:col-span-2">
            <Card className="border-slate-200">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-semibold text-slate-700">{t("cms.dash.recentPosts")}</CardTitle>
                <Link href="/cms/blog">
                  <Button variant="ghost" size="sm" className="text-xs text-teal-600 hover:text-teal-700 h-7">
                    {t("cms.dash.viewAll")} <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="pt-0">
                {recentPosts.length === 0 ? (
                  <div className="text-center py-8">
                    <Newspaper className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm text-slate-500">{t("cms.dash.noPosts")}</p>
                    <Link href="/cms/blog/new">
                      <Button size="sm" className="mt-3 bg-teal-600 hover:bg-teal-700 text-white">
                        {t("cms.dash.createFirstPost")}
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentPosts.map((post) => (
                      <div key={post.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                          <FileText className="w-4 h-4 text-slate-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-slate-900 truncate">{post.title}</p>
                            <Badge
                              variant="outline"
                              className={`text-xs shrink-0 ${
                                post.status === "published"
                                  ? "border-emerald-200 text-emerald-700 bg-emerald-50"
                                  : post.status === "draft"
                                  ? "border-amber-200 text-amber-700 bg-amber-50"
                                  : "border-slate-200 text-slate-500"
                              }`}
                            >
                              {postStatusLabel(post.status)}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {categoryLabel(post.category)} · {post.authorName} · {new Date(post.updatedAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US")}
                          </p>
                        </div>
                        <Link href={`/cms/blog/${post.id}`}>
                          <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity h-7 text-xs text-teal-600">
                            {t("cms.dash.edit")}
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Site Settings Summary */}
            {settings && settings.length > 0 && (
              <Card className="border-slate-200 mt-4">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-slate-700">{t("cms.dash.siteSettings")}</CardTitle>
                  <Link href="/cms/settings">
                    <Button variant="ghost" size="sm" className="text-xs text-teal-600 hover:text-teal-700 h-7">
                      {t("cms.dash.edit")} <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid grid-cols-2 gap-2">
                    {settings.slice(0, 4).map((s) => (
                      <div key={s.key} className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <p className="text-xs text-slate-400 truncate">{s.label || s.key}</p>
                        <p className="text-xs font-medium text-slate-700 truncate mt-0.5">{s.value || "—"}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </CMSLayout>
  );
}
