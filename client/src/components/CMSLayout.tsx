import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard,
  FileText,
  Layers,
  Users,
  Settings,
  LogOut,
  PanelLeft,
  ExternalLink,
  ChevronRight,
  Newspaper,
  ImageIcon,
} from "lucide-react";
import { useLocation, Link } from "wouter";
import { useState } from "react";
import { DashboardLayoutSkeleton } from "./DashboardLayoutSkeleton";
import { useLanguage } from "@/contexts/LanguageContext";

const CMS_NAV = [
  { icon: LayoutDashboard, labelKey: "cms.sidebar.dashboard", path: "/cms" },
  { icon: Newspaper, labelKey: "cms.sidebar.blog", path: "/cms/blog" },
  { icon: Layers, labelKey: "cms.sidebar.pages", path: "/cms/pages" },
  { icon: ImageIcon, labelKey: "cms.sidebar.media", path: "/cms/media" },
  { icon: Users, labelKey: "cms.sidebar.staff", path: "/cms/staff" },
  { icon: Settings, labelKey: "cms.sidebar.settings", path: "/cms/settings" },
];

export default function CMSLayout({ children }: { children: React.ReactNode }) {
  // Use staff JWT session — NOT Manus OAuth. Staff log in at /admin/login with email+password.
  const { data: staff, isLoading } = trpc.staffAuth.me.useQuery(undefined, {
    retry: false,
    staleTime: 60_000,
  });
  const logoutMutation = trpc.staffAuth.logout.useMutation({
    onSuccess: () => { window.location.href = "/admin/login"; },
  });
  const { t } = useLanguage();
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  if (isLoading) return <DashboardLayoutSkeleton />;

  // Not logged in — redirect to staff login page
  if (!staff) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-6 p-8 max-w-md w-full bg-white rounded-2xl shadow-lg border">
          <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center">
            <Settings className="w-6 h-6 text-teal-600" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-slate-900 mb-2">{t("cms.access.required")}</h1>
            <p className="text-sm text-slate-500">{t("cms.access.requiredBody")}</p>
          </div>
          <Button
            onClick={() => { window.location.href = "/admin/login"; }}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white"
          >
            {t("cms.access.signIn")}
          </Button>
        </div>
      </div>
    );
  }

  // Logged in but not admin — access denied
  if (staff.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-4 p-8 max-w-md w-full bg-white rounded-2xl shadow-lg border text-center">
          <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
            <Settings className="w-6 h-6 text-red-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">{t("cms.access.denied")}</h1>
          <p className="text-sm text-slate-500">{t("cms.access.deniedBody")}</p>
          <Link href="/">
            <Button variant="outline">{t("cms.access.return")}</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`flex flex-col bg-white border-r border-slate-200 transition-all duration-300 shrink-0 ${
          collapsed ? "w-16" : "w-60"
        }`}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-slate-100">
          {!collapsed && (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center shrink-0">
                <FileText className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-bold text-sm text-slate-900 truncate">UOIA CMS</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors text-slate-500 shrink-0"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
          {CMS_NAV.map((item) => {
            const isActive = location === item.path || (item.path !== "/cms" && location.startsWith(item.path));
            const label = t(item.labelKey);
            return (
              <Link key={item.path} href={item.path}>
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer group ${
                    isActive
                      ? "bg-teal-50 text-teal-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                  title={collapsed ? label : undefined}
                >
                  <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-teal-600" : "text-slate-400 group-hover:text-slate-600"}`} />
                  {!collapsed && <span className="truncate">{label}</span>}
                  {!collapsed && isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto text-teal-500" />}
                </div>
              </Link>
            );
          })}

          <div className="pt-2 mt-2 border-t border-slate-100">
            <Link href="/admin">
              <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all cursor-pointer group">
                <LayoutDashboard className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-slate-600" />
                {!collapsed && <span className="truncate">{t("cms.sidebar.admissions")}</span>}
                {!collapsed && <ExternalLink className="w-3 h-3 ml-auto text-slate-400" />}
              </div>
            </Link>
            <Link href="/">
              <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all cursor-pointer group">
                <ExternalLink className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-slate-600" />
                {!collapsed && <span className="truncate">{t("cms.sidebar.viewSite")}</span>}
              </div>
            </Link>
          </div>
        </nav>

        {/* Footer — shows logged-in staff name */}
        <div className="p-3 border-t border-slate-100">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 w-full px-2 py-2 rounded-xl hover:bg-slate-50 transition-colors text-left">
                <Avatar className="h-8 w-8 border border-slate-200 shrink-0">
                  <AvatarFallback className="text-xs font-semibold bg-teal-100 text-teal-700">
                    {staff.name?.charAt(0).toUpperCase() || "A"}
                  </AvatarFallback>
                </Avatar>
                {!collapsed && (
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{staff.name || t("cms.sidebar.defaultAdmin")}</p>
                    <p className="text-xs text-slate-400 truncate">{staff.email || ""}</p>
                  </div>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                onClick={() => logoutMutation.mutate()}
                className="cursor-pointer text-red-600 focus:text-red-600"
              >
                <LogOut className="mr-2 h-4 w-4" />
                {t("cms.access.signOut")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
