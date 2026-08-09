"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatusBadge from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { Application, User } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";

function SanctionTable() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ applications: Application[] }>("/sanction/applications")
      .then((r) => setApps(r.applications))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">Sanction — Applied Loans</h1>
        <p className="text-sm text-slate-500">Review and approve or reject submitted applications.</p>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">PAN</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Tenure</th>
              <th className="px-4 py-3">Applied</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading...</td>
              </tr>
            )}
            {!loading && apps.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">No applications awaiting review.</td>
              </tr>
            )}
            {apps.map((a) => (
              <tr key={a._id}>
                <td className="px-4 py-3 font-medium text-slate-900">{a.fullName}</td>
                <td className="px-4 py-3 text-slate-600">{a.pan}</td>
                <td className="px-4 py-3 text-slate-600">{formatCurrency(a.loanAmount)}</td>
                <td className="px-4 py-3 text-slate-600">{a.tenureDays}d</td>
                <td className="px-4 py-3 text-slate-600">{formatDate(a.appliedAt)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={a.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/dashboard/sanction/${a._id}`} className="font-medium text-indigo-600 hover:underline">
                    Review
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function SanctionPage() {
  return (
    <ProtectedRoute allow={["sanction"]}>
      <SanctionTable />
    </ProtectedRoute>
  );
}
