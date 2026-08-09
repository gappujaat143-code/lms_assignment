"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, roleHome } from "@/lib/auth-context";

// Bare /dashboard has no content of its own — bounce to the signed-in user's
// home module (Sales for Admin, or their own module for an executive role).
export default function DashboardIndexPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    router.replace(user ? roleHome(user.role) : "/login");
  }, [user, loading, router]);

  return <div className="flex min-h-[60vh] items-center justify-center text-slate-500">Loading...</div>;
}
