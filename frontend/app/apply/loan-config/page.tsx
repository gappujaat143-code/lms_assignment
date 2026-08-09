"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import ApplyStepper from "@/components/ApplyStepper";
import { api, ApiError } from "@/lib/api";
import { Application } from "@/lib/types";
import { formatCurrency } from "@/lib/format";

const RATE = 12;
const MIN_AMOUNT = 50000;
const MAX_AMOUNT = 500000;
const MIN_TENURE = 30;
const MAX_TENURE = 365;

function calc(principal: number, tenureDays: number) {
  const simpleInterest = (principal * RATE * tenureDays) / (365 * 100);
  return {
    simpleInterest: Math.round(simpleInterest * 100) / 100,
    totalRepayment: Math.round((principal + simpleInterest) * 100) / 100,
  };
}

function LoanConfigForm() {
  const router = useRouter();
  const [amount, setAmount] = useState(100000);
  const [tenure, setTenure] = useState(90);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api
      .get<{ application: Application | null }>("/borrower/application")
      .then(({ application }) => {
        if (!application || application.breStatus !== "PASSED") {
          router.replace("/apply/personal-details");
          return;
        }
        if (application.status !== "DRAFT") {
          router.replace("/apply/success");
          return;
        }
        if (!application.salarySlipUrl) {
          router.replace("/apply/salary-slip");
        }
      })
      .finally(() => setChecking(false));
  }, [router]);

  const result = useMemo(() => calc(amount, tenure), [amount, tenure]);

  const onApply = async () => {
    setSubmitting(true);
    setError("");
    try {
      await api.post("/borrower/apply", { loanAmount: amount, tenureDays: tenure });
      router.push("/apply/success");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) return <div className="mx-auto max-w-2xl px-4 py-10 text-center text-slate-500">Loading...</div>;

  return (
    <div className="card mx-auto max-w-2xl space-y-6">
      <h2 className="text-base font-semibold text-slate-900">Loan Configuration</h2>
      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="label mb-0">Loan Amount</label>
          <span className="text-sm font-semibold text-indigo-600">{formatCurrency(amount)}</span>
        </div>
        <input
          type="range"
          min={MIN_AMOUNT}
          max={MAX_AMOUNT}
          step={5000}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full accent-indigo-600"
        />
        <div className="mt-1 flex justify-between text-xs text-slate-400">
          <span>{formatCurrency(MIN_AMOUNT)}</span>
          <span>{formatCurrency(MAX_AMOUNT)}</span>
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="label mb-0">Tenure</label>
          <span className="text-sm font-semibold text-indigo-600">{tenure} days</span>
        </div>
        <input
          type="range"
          min={MIN_TENURE}
          max={MAX_TENURE}
          step={5}
          value={tenure}
          onChange={(e) => setTenure(Number(e.target.value))}
          className="w-full accent-indigo-600"
        />
        <div className="mt-1 flex justify-between text-xs text-slate-400">
          <span>{MIN_TENURE} days</span>
          <span>{MAX_TENURE} days</span>
        </div>
      </div>

      <div className="rounded-xl bg-indigo-50 p-4">
        <p className="mb-3 text-sm font-medium text-indigo-900">Repayment Summary</p>
        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <p className="text-slate-500">Principal</p>
            <p className="font-semibold text-slate-900">{formatCurrency(amount)}</p>
          </div>
          <div>
            <p className="text-slate-500">Interest Rate</p>
            <p className="font-semibold text-slate-900">{RATE}% p.a.</p>
          </div>
          <div>
            <p className="text-slate-500">Interest (SI)</p>
            <p className="font-semibold text-slate-900">{formatCurrency(result.simpleInterest)}</p>
          </div>
          <div>
            <p className="text-slate-500">Total Repayment</p>
            <p className="font-semibold text-indigo-700">{formatCurrency(result.totalRepayment)}</p>
          </div>
        </div>
      </div>

      <button onClick={onApply} disabled={submitting} className="btn-primary w-full">
        {submitting ? "Submitting..." : "Apply for Loan"}
      </button>
    </div>
  );
}

export default function LoanConfigPage() {
  return (
    <ProtectedRoute allow={["borrower"]}>
      <ApplyStepper current="loan-config" />
      <LoanConfigForm />
    </ProtectedRoute>
  );
}
