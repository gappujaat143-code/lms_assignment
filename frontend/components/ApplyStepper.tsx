"use client";

import { useAuth } from "@/lib/auth-context";

const STEPS = [
  { key: "personal-details", label: "Personal Details" },
  { key: "salary-slip", label: "Upload Salary Slip" },
  { key: "loan-config", label: "Loan Config & Apply" },
];

export default function ApplyStepper({ current }: { current: "personal-details" | "salary-slip" | "loan-config" }) {
  const { user, logout } = useAuth();
  const currentIdx = STEPS.findIndex((s) => s.key === current);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-bold text-slate-900">Loan Application</h1>
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span>{user?.name}</span>
          <button onClick={logout} className="font-medium text-indigo-600 hover:underline">
            Log out
          </button>
        </div>
      </div>

      <div className="mb-8 flex items-center">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                  i < currentIdx
                    ? "bg-indigo-600 text-white"
                    : i === currentIdx
                    ? "border-2 border-indigo-600 text-indigo-600"
                    : "border-2 border-slate-200 text-slate-400"
                }`}
              >
                {i < currentIdx ? "✓" : i + 1}
              </div>
              <span className={`mt-1.5 hidden text-center text-xs sm:block ${i === currentIdx ? "font-medium text-slate-900" : "text-slate-400"}`}>
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`mx-2 h-0.5 flex-1 ${i < currentIdx ? "bg-indigo-600" : "bg-slate-200"}`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
