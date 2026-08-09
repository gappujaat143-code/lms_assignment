export const INTEREST_RATE = 12; // % p.a., fixed
export const MIN_LOAN_AMOUNT = 50000;
export const MAX_LOAN_AMOUNT = 500000;
export const MIN_TENURE_DAYS = 30;
export const MAX_TENURE_DAYS = 365;

export interface LoanCalcResult {
  principal: number;
  tenureDays: number;
  rate: number;
  simpleInterest: number;
  totalRepayment: number;
}

// SI = (P * R * T) / (365 * 100), T = tenure in days
export function calculateLoan(principal: number, tenureDays: number): LoanCalcResult {
  const simpleInterest = (principal * INTEREST_RATE * tenureDays) / (365 * 100);
  const totalRepayment = principal + simpleInterest;
  return {
    principal,
    tenureDays,
    rate: INTEREST_RATE,
    simpleInterest: Math.round(simpleInterest * 100) / 100,
    totalRepayment: Math.round(totalRepayment * 100) / 100,
  };
}

export function validateLoanConfig(principal: number, tenureDays: number): string[] {
  const errors: string[] = [];
  if (!principal || principal < MIN_LOAN_AMOUNT || principal > MAX_LOAN_AMOUNT) {
    errors.push(`Loan amount must be between ₹${MIN_LOAN_AMOUNT} and ₹${MAX_LOAN_AMOUNT}.`);
  }
  if (!tenureDays || tenureDays < MIN_TENURE_DAYS || tenureDays > MAX_TENURE_DAYS) {
    errors.push(`Tenure must be between ${MIN_TENURE_DAYS} and ${MAX_TENURE_DAYS} days.`);
  }
  return errors;
}
