"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Role } from "@/lib/types";

const MODULES: { key: Role; label: string; href: string }[] = [
  { key: "sales", label: "Sales", href: "/dashboard/sales" },
  { key: "sanction", label: "Sanction", href: "/dashboard/sanction" },
  { key: "disbursement", label: "Disbursement", href: "/dashboard/disbursement" },
  { key: "collection", label: "Collection", href: "/dashboard/collection" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const visibleModules = user?.role === "admin" ? MODULES : MODULES.filter((m) => m.key === user?.role);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-8">
            <span className="text-lg font-bold text-slate-900">LMS Ops</span>
            <nav className="flex gap-1">
              {visibleModules.map((m) => (
                <Link
                  key={m.key}
                  href={m.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    pathname.startsWith(m.href) ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {m.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-700">
              {user?.role}
            </span>
            <span>{user?.name}</span>
            <button onClick={logout} className="font-medium text-indigo-600 hover:underline">
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
