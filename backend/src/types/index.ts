export enum Role {
  ADMIN = "admin",
  SALES = "sales",
  SANCTION = "sanction",
  DISBURSEMENT = "disbursement",
  COLLECTION = "collection",
  BORROWER = "borrower",
}

export enum EmploymentMode {
  SALARIED = "Salaried",
  SELF_EMPLOYED = "Self-Employed",
  UNEMPLOYED = "Unemployed",
}

// Application (loan) lifecycle:
// DRAFT      -> personal details captured & BRE passed, not yet applied
// APPLIED    -> borrower clicked "Apply" with loan config (pending sanction review)
// SANCTIONED -> sanction executive approved
// REJECTED   -> sanction executive rejected (terminal)
// DISBURSED  -> disbursement executive released funds
// CLOSED     -> collection total paid == total repayment (terminal)
export enum ApplicationStatus {
  DRAFT = "DRAFT",
  APPLIED = "APPLIED",
  SANCTIONED = "SANCTIONED",
  REJECTED = "REJECTED",
  DISBURSED = "DISBURSED",
  CLOSED = "CLOSED",
}

export interface JwtPayload {
  id: string;
  role: Role;
}
