import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, UserPlus, AlertTriangle } from "lucide-react";

export default function AdminSetup() {
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const seedMutation = trpc.staffAuth.seedAdmin.useMutation({
    onSuccess: () => {
      toast.success("Admin account created! You can now sign in.");
      navigate("/admin/login");
    },
    onError: (err) => {
      if (err.message?.includes("already seeded")) {
        toast.error("An admin account already exists. Please use the login page.");
        navigate("/admin/login");
      } else {
        toast.error(err.message || "Setup failed.");
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      toast.error("All fields are required.");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    seedMutation.mutate({ name: name.trim(), email: email.trim(), password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-600/20 border border-amber-500/30 mb-4">
            <UserPlus className="w-8 h-8 text-amber-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">First-Time Setup</h1>
          <p className="text-slate-400 text-sm mt-1">Create the initial administrator account</p>
        </div>

        <Card className="bg-slate-800/60 border-slate-700/50 backdrop-blur-sm shadow-2xl">
          <CardHeader className="pb-4">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-900/20 border border-amber-700/30 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
              <p className="text-amber-300 text-xs">
                This page is only available once — when no staff accounts exist. After setup, it will be disabled automatically.
              </p>
            </div>
            <CardTitle className="text-white text-xl">Create Admin Account</CardTitle>
            <CardDescription className="text-slate-400">
              This will be the primary administrator for the staff portal.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-300 text-sm">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Dixie Aragon"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
                  disabled={seedMutation.isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-300 text-sm">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@universaloneacademy.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
                  disabled={seedMutation.isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-300 text-sm">Password (min. 8 characters)</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
                  disabled={seedMutation.isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm" className="text-slate-300 text-sm">Confirm Password</Label>
                <Input
                  id="confirm"
                  type="password"
                  placeholder="••••••••"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
                  disabled={seedMutation.isPending}
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-500 text-white font-semibold mt-2"
                disabled={seedMutation.isPending}
              >
                {seedMutation.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating account…</>
                ) : (
                  "Create Admin Account"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
