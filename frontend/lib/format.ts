export function formatCurrency(amount?: number): string {
  if (amount === undefined || amount === null) return "-";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(
    amount
  );
}

export function formatDate(date?: string): string {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export const STATUS_STYLES: Record<string, string> = {
  DRAFT: "bg-slate-100 text-slate-700",
  APPLIED: "bg-amber-100 text-amber-700",
  SANCTIONED: "bg-blue-100 text-blue-700",
  REJECTED: "bg-red-100 text-red-700",
  DISBURSED: "bg-emerald-100 text-emerald-700",
  CLOSED: "bg-purple-100 text-purple-700",
  NOT_STARTED: "bg-slate-100 text-slate-500",
};
