"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatusBadge from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { Application, User } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";

function CollectionTable() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ applications: Application[] }>("/collection/applications")
      .then((r) => setApps(r.applications))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">Collection — Active Loans</h1>
        <p className="text-sm text-slate-500">Record repayments against disbursed loans.</p>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Total Repayment</th>
              <th className="px-4 py-3">Paid</th>
              <th className="px-4 py-3">Outstanding</th>
              <th className="px-4 py-3">Disbursed</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading...</td></tr>
            )}
            {!loading && apps.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No active loans right now.</td></tr>
            )}
            {apps.map((a) => {
              const applicant = a.user as User;
              const outstanding = a.outstandingAmount ?? (a.totalRepayment ? a.totalRepayment - a.totalPaid : 0);
              return (
                <tr key={a._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{a.fullName}<div className="text-xs font-normal text-slate-400">{applicant?.email}</div></td>
                  <td className="px-4 py-3 text-slate-600">{formatCurrency(a.totalRepayment)}</td>
                  <td className="px-4 py-3 text-emerald-600">{formatCurrency(a.totalPaid)}</td>
                  <td className="px-4 py-3 font-medium text-amber-600">{formatCurrency(outstanding)}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(a.disbursedAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/dashboard/collection/${a._id}`} className="font-medium text-indigo-600 hover:underline">
                      Manage
                    </Link>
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

export default function CollectionPage() {
  return (
    <ProtectedRoute allow={["collection"]}>
      <CollectionTable />
    </ProtectedRoute>
  );
}
