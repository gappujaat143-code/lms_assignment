"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatusBadge from "@/components/StatusBadge";
import { api, ApiError, API_URL } from "@/lib/api";
import { Application, User } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";

function ReviewDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    api
      .get<{ application: Application }>(`/sanction/applications/${id}`)
      .then((r) => setApp(r.application))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const approve = async () => {
    setSubmitting(true);
    setError("");
    try {
      await api.patch(`/sanction/applications/${id}/approve`);
      router.push("/dashboard/sanction");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to approve.");
    } finally {
      setSubmitting(false);
    }
  };

  const reject = async () => {
    if (!reason.trim()) {
      setError("A rejection reason is required.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await api.patch(`/sanction/applications/${id}/reject`, { reason });
      router.push("/dashboard/sanction");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to reject.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-slate-500">Loading...</div>;
  if (!app) return <div className="py-20 text-center text-slate-500">Application not found.</div>;

  const applicant = app.user as User;

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/dashboard/sanction" className="mb-4 inline-block text-sm text-indigo-600 hover:underline">
        ← Back to list
      </Link>

      <div className="card space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-slate-900">{app.fullName}</h1>
          <StatusBadge status={app.status} />
        </div>

        {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
          <div><p className="text-slate-500">Email</p><p className="font-medium text-slate-900">{applicant?.email}</p></div>
          <div><p className="text-slate-500">Phone</p><p className="font-medium text-slate-900">{applicant?.phone || "-"}</p></div>
          <div><p className="text-slate-500">PAN</p><p className="font-medium text-slate-900">{app.pan}</p></div>
          <div><p className="text-slate-500">DOB</p><p className="font-medium text-slate-900">{formatDate(app.dob)}</p></div>
          <div><p className="text-slate-500">Employment</p><p className="font-medium text-slate-900">{app.employmentMode}</p></div>
          <div><p className="text-slate-500">Monthly Salary</p><p className="font-medium text-slate-900">{formatCurrency(app.monthlySalary)}</p></div>
        </div>

        <div className="rounded-xl bg-indigo-50 p-4">
          <p className="mb-3 text-sm font-medium text-indigo-900">Loan Request</p>
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div><p className="text-slate-500">Amount</p><p className="font-semibold text-slate-900">{formatCurrency(app.loanAmount)}</p></div>
            <div><p className="text-slate-500">Tenure</p><p className="font-semibold text-slate-900">{app.tenureDays} days</p></div>
            <div><p className="text-slate-500">Interest</p><p className="font-semibold text-slate-900">{formatCurrency(app.simpleInterest)}</p></div>
            <div><p className="text-slate-500">Total Repayment</p><p className="font-semibold text-indigo-700">{formatCurrency(app.totalRepayment)}</p></div>
          </div>
        </div>

        {app.salarySlipUrl && (
          <a
            href={`${API_URL.replace("/api", "")}${app.salarySlipUrl}`}
            target="_blank"
            rel="noreferrer"
            className="inline-block text-sm font-medium text-indigo-600 hover:underline"
          >
            View salary slip ({app.salarySlipOriginalName})
          </a>
        )}

        {app.status === "APPLIED" && (
          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4">
            {!showRejectBox ? (
              <div className="flex gap-3">
                <button onClick={approve} disabled={submitting} className="btn-primary flex-1">
                  {submitting ? "Approving..." : "Approve & Sanction"}
                </button>
                <button onClick={() => setShowRejectBox(true)} className="btn-danger flex-1">
                  Reject
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="label">Rejection reason</label>
                <textarea className="input" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
                <div className="flex gap-3">
                  <button onClick={reject} disabled={submitting} className="btn-danger flex-1">
                    {submitting ? "Rejecting..." : "Confirm Reject"}
                  </button>
                  <button onClick={() => setShowRejectBox(false)} className="btn-secondary flex-1">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SanctionDetailPage() {
  return (
    <ProtectedRoute allow={["sanction"]}>
      <ReviewDetail />
    </ProtectedRoute>
  );
}
