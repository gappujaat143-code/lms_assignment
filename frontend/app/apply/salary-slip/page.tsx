"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import ApplyStepper from "@/components/ApplyStepper";
import { api, ApiError } from "@/lib/api";
import { Application } from "@/lib/types";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];

function UploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(true);
  const [existingName, setExistingName] = useState<string | null>(null);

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
        if (application.salarySlipUrl) setExistingName(application.salarySlipOriginalName || "salary-slip");
      })
      .finally(() => setChecking(false));
  }, [router]);

  const onFileChange = (f: File | null) => {
    setError("");
    if (f) {
      if (!ALLOWED.includes(f.type)) {
        setError("Only PDF, JPG, and PNG files are allowed.");
        return;
      }
      if (f.size > MAX_SIZE) {
        setError("File must be 5 MB or smaller.");
        return;
      }
    }
    setFile(f);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a file to upload.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("salarySlip", file);
      await api.post("/borrower/salary-slip", formData, true);
      router.push("/apply/loan-config");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) return <div className="mx-auto max-w-2xl px-4 py-10 text-center text-slate-500">Loading...</div>;

  return (
    <form onSubmit={onSubmit} className="card mx-auto max-w-2xl space-y-4">
      <h2 className="text-base font-semibold text-slate-900">Upload Salary Slip</h2>
      <p className="text-sm text-slate-500">Accepted formats: PDF, JPG, PNG. Max size: 5 MB.</p>

      {existingName && !file && (
        <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          Already uploaded: {existingName}. Choose a new file below to replace it.
        </div>
      )}
      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 px-6 py-10 text-center hover:border-indigo-400">
        <span className="text-sm font-medium text-slate-700">{file ? file.name : "Click to select a file"}</span>
        <span className="mt-1 text-xs text-slate-400">or drag and drop</span>
        <input
          type="file"
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => onFileChange(e.target.files?.[0] || null)}
        />
      </label>

      <button type="submit" disabled={submitting} className="btn-primary w-full">
        {submitting ? "Uploading..." : "Upload & Continue"}
      </button>
    </form>
  );
}

export default function SalarySlipPage() {
  return (
    <ProtectedRoute allow={["borrower"]}>
      <ApplyStepper current="salary-slip" />
      <UploadForm />
    </ProtectedRoute>
  );
}
