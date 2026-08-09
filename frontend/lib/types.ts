export type Role = "admin" | "sales" | "sanction" | "disbursement" | "collection" | "borrower";

export type ApplicationStatus = "DRAFT" | "APPLIED" | "SANCTIONED" | "REJECTED" | "DISBURSED" | "CLOSED";

export type EmploymentMode = "Salaried" | "Self-Employed" | "Unemployed";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
}

export interface Application {
  _id: string;
  user: string | User;
  fullName: string;
  pan: string;
  dob: string;
  monthlySalary: number;
  employmentMode: EmploymentMode;
  breStatus: "PASSED" | "FAILED";
  breReasons: string[];
  salarySlipUrl?: string;
  salarySlipOriginalName?: string;
  loanAmount?: number;
  tenureDays?: number;
  interestRate: number;
  simpleInterest?: number;
  totalRepayment?: number;
  status: ApplicationStatus;
  appliedAt?: string;
  sanctionedAt?: string;
  rejectionReason?: string;
  disbursedAt?: string;
  totalPaid: number;
  outstandingAmount?: number;
  closedAt?: string;
  createdAt: string;
}

export interface Payment {
  _id: string;
  application: string;
  utrNumber: string;
  amount: number;
  date: string;
  createdAt: string;
}
