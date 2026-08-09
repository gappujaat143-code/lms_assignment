import { EmploymentMode } from "../types";

// PAN format: 5 letters, 4 digits, 1 letter (e.g. ABCDE1234F) - standard Indian PAN regex
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export interface BreInput {
  dob: string | Date;
  monthlySalary: number;
  pan: string;
  employmentMode: EmploymentMode | string;
}

export interface BreResult {
  passed: boolean;
  reasons: string[];
  age: number;
}

function calculateAge(dob: Date): number {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

// Server is the source of truth for BRE (client mirrors these rules only for UX,
// e.g. instant feedback / disabling the Next button, since client-side checks can
// be bypassed by calling the API directly). The server must always re-validate.
export function runBRE(input: BreInput): BreResult {
  const reasons: string[] = [];
  const dob = new Date(input.dob);
  const age = calculateAge(dob);

  if (Number.isNaN(age) || age < 23 || age > 50) {
    reasons.push("Age must be between 23 and 50 years.");
  }

  if (!input.monthlySalary || input.monthlySalary < 25000) {
    reasons.push("Monthly salary must be at least ₹25,000.");
  }

  if (!PAN_REGEX.test((input.pan || "").toUpperCase())) {
    reasons.push("PAN does not match a valid format (e.g. ABCDE1234F).");
  }

  if (input.employmentMode === EmploymentMode.UNEMPLOYED) {
    reasons.push("Unemployed applicants are not eligible.");
  }

  return { passed: reasons.length === 0, reasons, age };
}
