"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import ApplyStepper from "@/components/ApplyStepper";
import { api, ApiError } from "@/lib/api";
import { Application, EmploymentMode } from "@/lib/types";

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

function PersonalDetailsForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [pan, setPan] = useState("");
  const [dob, setDob] = useState("");
  const [monthlySalary, setMonthlySalary] = useState("");
  const [employmentMode, setEmploymentMode] = useState<EmploymentMode>("Salaried");
  const [reasons, setReasons] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(true);

  // If the borrower already has an in-progress (or later-stage) application, skip ahead.
  useEffect(() => {
    api
      .get<{ application: Application | null }>("/borrower/application")
      .then(({ application }) => {
        if (application && application.status !== "DRAFT") {
          router.replace("/apply/success");
        } else if (application) {
          setFullName(application.fullName);
          setPan(application.pan);
          setDob(application.dob.slice(0, 10));
          setMonthlySalary(String(application.monthlySalary));
          setEmploymentMode(application.employmentMode);
          if (application.salarySlipUrl) router.replace("/apply/loan-config");
        }
      })
      .finally(() => setChecking(false));
  }, [router]);

  // Client-side mirror of the BRE, purely for instant UX feedback. The server
  // re-validates every rule independently and is the actual source of truth,
  // since this client check can be trivially bypassed.
  const clientPreview = () => {
    const issues: string[] = [];
    if (dob) {
      const age = Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000));
      if (age < 23 || age > 50) issues.push("Age must be between 23 and 50 years.");
    }
    if (monthlySalary && Number(monthlySalary) < 25000) issues.push("Monthly salary must be at least ₹25,000.");
    if (pan && !PAN_REGEX.test(pan.toUpperCase())) issues.push("PAN format looks invalid (e.g. ABCDE1234F).");
    if (employmentMode === "Unemployed") issues.push("Unemployed applicants are not eligible.");
    return issues;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setReasons([]);
    setSubmitting(true);
    try {
      await api.post("/borrower/personal-details", {
        fullName,
        pan: pan.toUpperCase(),
        dob,
        monthlySalary: Number(monthlySalary),
        employmentMode,
      });
      router.push("/apply/salary-slip");
    } catch (err) {
      if (err instanceof ApiError && err.errors?.length) {
        setReasons(err.errors);
      } else if (err instanceof ApiError) {
        setReasons([err.message]);
      } else {
        setReasons(["Something went wrong. Please try again."]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) return <div className="mx-auto max-w-2xl px-4 py-10 text-center text-slate-500">Loading...</div>;

  return (
    <form onSubmit={onSubmit} className="card mx-auto max-w-2xl space-y-4">
      <h2 className="text-base font-semibold text-slate-900">Personal Details &amp; Eligibility</h2>

      {reasons.length > 0 && (
        <div className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <p className="mb-1 font-medium">Your application isn't eligible right now:</p>
          <ul className="ml-4 list-disc space-y-0.5">
            {reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Full Name</label>
          <input className="input" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div>
          <label className="label">PAN</label>
          <input
            className="input uppercase"
            required
            maxLength={10}
            placeholder="ABCDE1234F"
            value={pan}
            onChange={(e) => setPan(e.target.value.toUpperCase())}
          />
        </div>
        <div>
          <label className="label">Date of Birth</label>
          <input className="input" type="date" required value={dob} onChange={(e) => setDob(e.target.value)} />
        </div>
        <div>
          <label className="label">Monthly Salary (₹)</label>
          <input
            className="input"
            type="number"
            required
            min={0}
            value={monthlySalary}
            onChange={(e) => setMonthlySalary(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Employment Mode</label>
          <select className="input" value={employmentMode} onChange={(e) => setEmploymentMode(e.target.value as EmploymentMode)}>
            <option value="Salaried">Salaried</option>
            <option value="Self-Employed">Self-Employed</option>
            <option value="Unemployed">Unemployed</option>
          </select>
        </div>
      </div>

      {clientPreview().length > 0 && (
        <p className="text-xs text-amber-600">Heads up: {clientPreview().join(" ")}</p>
      )}

      <button type="submit" disabled={submitting} className="btn-primary w-full">
        {submitting ? "Checking eligibility..." : "Check Eligibility & Continue"}
      </button>
    </form>
  );
}

export default function PersonalDetailsPage() {
  return (
    <ProtectedRoute allow={["borrower"]}>
      <ApplyStepper current="personal-details" />
      <PersonalDetailsForm />
    </ProtectedRoute>
  );
}
