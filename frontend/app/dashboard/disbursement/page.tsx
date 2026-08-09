"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatusBadge from "@/components/StatusBadge";
import { api, ApiError } from "@/lib/api";
import { Application, User } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";

function DisbursementTable() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api
      .get<{ applications: Application[] }>("/disbursement/applications")
      .then((r) => setApps(r.applications))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const disburse = async (id: string) => {
    setBusyId(id);
    setError("");
    try {
      await api.patch(`/disbursement/applications/${id}/disburse`);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to disburse loan.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">Disbursement — Sanctioned Loans</h1>
        <p className="text-sm text-slate-500">Release funds for sanctioned loans.</p>
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Total Repayment</th>
              <th className="px-4 py-3">Sanctioned</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading...</td></tr>
            )}
            {!loading && apps.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No sanctioned loans awaiting disbursement.</td></tr>
            )}
            {apps.map((a) => {
              const applicant = a.user as User;
              return (
                <tr key={a._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{a.fullName}<div className="text-xs font-normal text-slate-400">{applicant?.email}</div></td>
                  <td className="px-4 py-3 text-slate-600">{formatCurrency(a.loanAmount)}</td>
                  <td className="px-4 py-3 text-slate-600">{formatCurrency(a.totalRepayment)}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(a.sanctionedAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => disburse(a._id)}
                      disabled={busyId === a._id}
                      className="btn-primary px-3 py-1.5 text-xs"
                    >
                      {busyId === a._id ? "Disbursing..." : "Mark Disbursed"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DisbursementPage() {
  return (
    <ProtectedRoute allow={["disbursement"]}>
      <DisbursementTable />
    </ProtectedRoute>
  );
}
