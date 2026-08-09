# Loan Management System (LMS)

A full-stack lending platform: borrowers apply for loans through a multi-step portal, and
internal executives manage those loans through their lifecycle via a role-based Operations
Dashboard.

**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS · Node.js + Express + TypeScript ·
MongoDB + Mongoose · JWT + bcrypt

> **Read `WHATS_LEFT_FOR_NEXT_CLAUDE.md` first** — it documents exactly what's built, what's
> untested, and what remains before this is submission-ready.
>
> This repository is also prepared for local development with the frontend and backend running
> separately on ports 3000 and 5000.

---

## 1. Project Structure

```
lms/
├── backend/            Express + TypeScript API
│   └── src/
│       ├── config/      DB connection
│       ├── models/      User, Application (loan), Payment (Mongoose schemas)
│       ├── middleware/  JWT auth, RBAC, file upload (multer)
│       ├── controllers/ auth, borrower, sales, sanction, disbursement, collection
│       ├── routes/      one router per module, all RBAC-guarded
│       ├── utils/       BRE (business rule engine), loan math (Simple Interest)
│       ├── seed/        seed.ts — creates one login per role
│       ├── app.ts       Express app + middleware wiring
│       └── server.ts    entrypoint
│
└── frontend/           Next.js App Router + TypeScript + Tailwind
    ├── app/
    │   ├── login, signup/            auth pages
    │   ├── apply/                    borrower's 3-step flow + status page
    │   │   ├── personal-details/     Step 2: details + BRE
    │   │   ├── salary-slip/          Step 3: file upload
    │   │   ├── loan-config/          Step 4: sliders + live calc + apply
    │   │   └── success/              status tracker page
    │   └── dashboard/                Ops dashboard (role-gated layout + nav)
    │       ├── sales/                lead tracking
    │       ├── sanction/[id]/        review, approve/reject
    │       ├── disbursement/         mark loans disbursed
    │       └── collection/[id]/      record payments, auto-close
    ├── components/       ProtectedRoute, StatusBadge, ApplyStepper
    └── lib/               api client, auth context, types, formatters
```

## 2. Data Model

**User** — `name, email, password (hashed), phone, role`
Role is one of `admin | sales | sanction | disbursement | collection | borrower`.

**Application** (the loan/application record) — one per borrower attempt:
- Personal details: `fullName, pan, dob, monthlySalary, employmentMode`
- BRE result: `breStatus (PASSED/FAILED), breReasons[]`
- `salarySlipUrl`, `salarySlipOriginalName`
- Loan config: `loanAmount, tenureDays, interestRate, simpleInterest, totalRepayment`
- Lifecycle: `status, appliedAt, sanctionedBy/At, rejectionReason, disbursedBy/At, totalPaid, outstandingAmount, closedAt`

**Payment** — `application, utrNumber (unique), amount, date, recordedBy`

### Status lifecycle

```
DRAFT --(apply)--> APPLIED --(approve)--> SANCTIONED --(disburse)--> DISBURSED --(fully paid)--> CLOSED
                       \--(reject)--> REJECTED
```

- `DRAFT` is created the moment a borrower's personal details pass the BRE (Step 2). It is
  **not yet a real application** — Sales treats these as "leads," alongside users with no
  application at all.
- `APPLIED` is set only once the borrower has uploaded a salary slip AND configured + submitted
  the loan on Step 4.
- Only a `sanction` role can move `APPLIED → SANCTIONED/REJECTED`.
- Only a `disbursement` role can move `SANCTIONED → DISBURSED`.
- `collection` records payments against `DISBURSED` loans; when `totalPaid >= totalRepayment`
  the backend auto-transitions the loan to `CLOSED`.

## 3. Business Rule Engine (BRE)

Runs **server-side only** as the source of truth (`backend/src/utils/bre.ts`). The frontend
mirrors the same checks client-side purely for instant UX feedback (disabling buttons, inline
warnings) — but the client check is cosmetic and can be bypassed, so the server always
re-validates independently. Rejects if:

| Rule | Condition |
|---|---|
| Age | Not between 23 and 50 |
| Salary | Below ₹25,000/month |
| PAN | Doesn't match `^[A-Z]{5}[0-9]{4}[A-Z]$` |
| Employment | `Unemployed` |

## 4. Loan Math

Fixed rate: **12% p.a.** Simple Interest:

```
SI = (P × R × T) / (365 × 100)      where T = tenure in days
Total Repayment = P + SI
```

Implemented identically in `backend/src/utils/loanCalc.ts` (authoritative) and mirrored in
`frontend/app/apply/loan-config/page.tsx` for the live slider preview.

## 5. RBAC

- Roles live on `User.role`. JWT payload is `{ id, role }`.
- `middleware/auth.ts` exports `protect` (verifies JWT, loads user) and `authorize(...roles)`
  (403s unless the user's role is in the list — **Admin always passes**).
- Every module router calls `router.use(protect, authorize(ROLE))` — enforced on the backend,
  not just hidden in the frontend nav.
- Frontend: `components/ProtectedRoute.tsx` redirects unauthenticated/unauthorized users; the
  dashboard nav (`app/dashboard/layout.tsx`) only renders links the current role can access.
- Unauthorized API calls return **401** (no/invalid token) or **403** (valid token, wrong role).

## 6. Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB running locally, or an Atlas connection string

### Backend

```bash
cd backend
cp .env.example .env       # then edit MONGO_URI / JWT_SECRET as needed
npm install
npm run seed                # creates one account per role (prints credentials)
npm run dev                 # starts on http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev                        # starts on http://localhost:3000
```

Open http://localhost:3000 — it redirects to `/login`.

## 7. Seeded Login Credentials

Run `npm run seed` in `backend/`. All accounts share the password below:

| Role | Email | Password |
|---|---|---|
| Admin | admin@lms.test | Password@123 |
| Sales | sales@lms.test | Password@123 |
| Sanction | sanction@lms.test | Password@123 |
| Disbursement | disbursement@lms.test | Password@123 |
| Collection | collection@lms.test | Password@123 |
| Borrower | borrower@lms.test | Password@123 |

Admin can access every dashboard module; each executive role sees only their own.

## 8. Manual End-to-End Test Script

1. Log in as `borrower@lms.test` → land on Step 2 (Personal Details).
2. Try an invalid input (age <23, or Unemployed) → confirm BRE rejection with reasons shown.
3. Enter valid details → passes → Step 3: upload a PDF/JPG/PNG under 5MB.
4. Step 4: move the sliders, watch the live SI/Total Repayment update, click Apply.
5. Log out, log in as `sales@lms.test` → confirm this borrower no longer appears as a lead
   (their application is now `APPLIED`, not `DRAFT`) — sign up a *second* borrower and confirm
   they DO show as a lead.
6. Log in as `sanction@lms.test` → open the application → Approve (or Reject with a reason).
7. Log in as `disbursement@lms.test` → mark the sanctioned loan as Disbursed.
8. Log in as `collection@lms.test` → record partial payments with unique UTR numbers; confirm
   duplicate UTRs are rejected and overpayment beyond the outstanding balance is blocked.
9. Pay off the remaining balance → confirm the loan status flips to `CLOSED` automatically.
10. Log back in as the borrower → `/apply/success` should reflect the live status throughout.
