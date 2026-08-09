"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatusBadge from "@/components/StatusBadge";
import { api, ApiError } from "@/lib/api";
import { Application, Payment, User } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";

function CollectionDetail() {
  const { id } = useParams<{ id: string }>();
  const [app, setApp] = useState<Application | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const [utrNumber, setUtrNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    Promise.all([
      api.get<{ application: Application }>(`/collection/applications/${id}`),
      api.get<{ payments: Payment[] }>(`/collection/applications/${id}/payments`),
    ])
      .then(([appRes, paymentsRes]) => {
        setApp(appRes.application);
        setPayments(paymentsRes.payments);
      })
      .catch(() => setApp(null))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const outstanding = app ? (app.outstandingAmount ?? (app.totalRepayment ? app.totalRepayment - app.totalPaid : 0)) : 0;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!utrNumber.trim()) return setError("UTR number is required.");
    const amt = Number(amount);
    if (!amt || amt <= 0) return setError("Enter a valid payment amount.");
    if (amt > outstanding) return setError(`Amount exceeds outstanding balance of ${formatCurrency(outstanding)}.`);

    setSubmitting(true);
    try {
      await api.post(`/collection/applications/${id}/payments`, { utrNumber, amount: amt, date });
      setUtrNumber("");
      setAmount("");
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to record payment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-slate-500">Loading...</div>;
  if (!app) return <div className="py-20 text-center text-slate-500">Loan not found or not active.</div>;

  const applicant = app.user as User;
  const isClosed = app.status === "CLOSED";

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/dashboard/collection" className="mb-4 inline-block text-sm text-indigo-600 hover:underline">
        ← Back to list
      </Link>

      <div className="card mb-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-slate-900">{app.fullName}</h1>
          <StatusBadge status={app.status} />
        </div>
        <p className="text-sm text-slate-500">{applicant?.email}</p>

        <div className="grid grid-cols-3 gap-3 rounded-xl bg-indigo-50 p-4 text-sm">
          <div><p className="text-slate-500">Total Repayment</p><p className="font-semibold text-slate-900">{formatCurrency(app.totalRepayment)}</p></div>
          <div><p className="text-slate-500">Paid</p><p className="font-semibold text-emerald-600">{formatCurrency(app.totalPaid)}</p></div>
          <div><p className="text-slate-500">Outstanding</p><p className="font-semibold text-amber-600">{formatCurrency(outstanding)}</p></div>
        </div>
      </div>

      {!isClosed && (
        <form onSubmit={onSubmit} className="card mb-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Record a Payment</h2>
          {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">UTR Number</label>
              <input className="input" value={utrNumber} onChange={(e) => setUtrNumber(e.target.value)} placeholder="Unique reference" />
            </div>
            <div>
              <label className="label">Amount (₹)</label>
              <input className="input" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div>
              <label className="label">Date</label>
              <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Recording..." : "Record Payment"}
          </button>
        </form>
      )}

      <div className="card p-0">
        <h2 className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">Payment History</h2>
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">UTR</th>
              <th className="px-4 py-2">Amount</th>
              <th className="px-4 py-2">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.length === 0 && (
              <tr><td colSpan={3} className="px-4 py-6 text-center text-slate-400">No payments recorded yet.</td></tr>
            )}
            {payments.map((p) => (
              <tr key={p._id}>
                <td className="px-4 py-2 text-slate-700">{p.utrNumber}</td>
                <td className="px-4 py-2 font-medium text-slate-900">{formatCurrency(p.amount)}</td>
                <td className="px-4 py-2 text-slate-600">{formatDate(p.date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function CollectionDetailPage() {
  return (
    <ProtectedRoute allow={["collection"]}>
      <CollectionDetail />
    </ProtectedRoute>
  );
}
