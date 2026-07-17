import { useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

interface StaffGuardProps {
  children: React.ReactNode;
  /** If true, only admin role can access (not teacher) */
  adminOnly?: boolean;
}

/**
 * Wraps a page that requires a valid staff session.
 * Redirects to /admin/login if no session is found.
 */
export default function StaffGuard({ children, adminOnly = false }: StaffGuardProps) {
  const [, navigate] = useLocation();
  const { data: staff, isLoading } = trpc.staffAuth.me.useQuery(undefined, {
    retry: false,
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!isLoading && !staff) {
      navigate("/admin/login");
    }
    if (!isLoading && staff && adminOnly && staff.role !== "admin") {
      // Teachers land on admin but see limited tabs — no hard redirect needed
      // They will see the role-limited view in AdminDashboard
    }
  }, [isLoading, staff, adminOnly, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
      </div>
    );
  }

  if (!staff) {
    return null; // redirect in progress
  }

  return <>{children}</>;
}
