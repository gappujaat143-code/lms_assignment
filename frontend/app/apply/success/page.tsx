"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";
import { Application } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";

const STATUS_COPY: Record<string, string> = {
  APPLIED: "Your application has been submitted and is awaiting sanction review.",
  SANCTIONED: "Your loan has been sanctioned and is awaiting disbursement.",
  REJECTED: "Unfortunately your application was rejected.",
  DISBURSED: "Your loan has been disbursed. Repayment is now due.",
  CLOSED: "Your loan is fully repaid and closed. 🎉",
};

function StatusView() {
  const { user, logout } = useAuth();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ application: Application | null }>("/borrower/application")
      .then((r) => setApp(r.application))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-20 text-center text-slate-500">Loading...</div>;
  if (!app) return <div className="py-20 text-center text-slate-500">No application found.</div>;

  const outstanding = app.outstandingAmount ?? (app.totalRepayment ? app.totalRepayment - app.totalPaid : undefined);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-bold text-slate-900">My Loan</h1>
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span>{user?.name}</span>
          <button onClick={logout} className="font-medium text-indigo-600 hover:underline">
            Log out
          </button>
        </div>
      </div>

      <div className="card space-y-5">
        <div className="flex items-center justify-between">
          <StatusBadge status={app.status} />
          <span className="text-xs text-slate-400">Applied {formatDate(app.appliedAt)}</span>
        </div>

        <p className="text-sm text-slate-600">{STATUS_COPY[app.status] || "Your application is in progress."}</p>

        {app.status === "REJECTED" && app.rejectionReason && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Reason: {app.rejectionReason}</div>
        )}

        <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-slate-500">Loan Amount</p>
            <p className="font-semibold text-slate-900">{formatCurrency(app.loanAmount)}</p>
          </div>
          <div>
            <p className="text-slate-500">Tenure</p>
            <p className="font-semibold text-slate-900">{app.tenureDays} days</p>
          </div>
          <div>
            <p className="text-slate-500">Total Repayment</p>
            <p className="font-semibold text-slate-900">{formatCurrency(app.totalRepayment)}</p>
          </div>
          {(app.status === "DISBURSED" || app.status === "CLOSED") && (
            <>
              <div>
                <p className="text-slate-500">Paid So Far</p>
                <p className="font-semibold text-emerald-600">{formatCurrency(app.totalPaid)}</p>
              </div>
              <div>
                <p className="text-slate-500">Outstanding</p>
                <p className="font-semibold text-amber-600">{formatCurrency(outstanding)}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <ProtectedRoute allow={["borrower"]}>
      <StatusView />
    </ProtectedRoute>
  );
}
