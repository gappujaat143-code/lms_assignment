"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatusBadge from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";

interface Lead {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
  applicationStage: string;
  breStatus: string | null;
}

function SalesTable() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ leads: Lead[] }>("/sales/leads")
      .then((r) => setLeads(r.leads))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">Sales — Leads</h1>
        <p className="text-sm text-slate-500">Registered borrowers who haven't submitted a full application yet.</p>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Signed Up</th>
              <th className="px-4 py-3">Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">Loading...</td>
              </tr>
            )}
            {!loading && leads.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">No leads right now.</td>
              </tr>
            )}
            {leads.map((l) => (
              <tr key={l._id}>
                <td className="px-4 py-3 font-medium text-slate-900">{l.name}</td>
                <td className="px-4 py-3 text-slate-600">{l.email}</td>
                <td className="px-4 py-3 text-slate-600">{l.phone || "-"}</td>
                <td className="px-4 py-3 text-slate-600">{formatDate(l.createdAt)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={l.applicationStage} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function SalesPage() {
  return (
    <ProtectedRoute allow={["sales"]}>
      <SalesTable />
    </ProtectedRoute>
  );
}
