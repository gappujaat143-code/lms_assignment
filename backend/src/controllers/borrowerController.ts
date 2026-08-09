import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import Application from "../models/Application";
import { runBRE } from "../utils/bre";
import { calculateLoan, validateLoanConfig } from "../utils/loanCalc";
import { ApplicationStatus, EmploymentMode } from "../types";

// Returns the borrower's current in-progress or most recent application (if any).
export const getMyApplication = async (req: AuthRequest, res: Response) => {
  const app = await Application.findOne({ user: req.user!._id }).sort({ createdAt: -1 });
  res.json({ application: app });
};

// Step 2: Personal details + BRE. Creates a DRAFT application only if BRE passes.
export const submitPersonalDetails = async (req: AuthRequest, res: Response) => {
  try {
    const { fullName, pan, dob, monthlySalary, employmentMode } = req.body;

    if (!fullName || !pan || !dob || monthlySalary === undefined || !employmentMode) {
      return res.status(400).json({ message: "All personal details fields are required." });
    }
    if (!Object.values(EmploymentMode).includes(employmentMode)) {
      return res.status(400).json({ message: "Invalid employment mode." });
    }

    const bre = runBRE({ dob, monthlySalary, pan, employmentMode });

    if (!bre.passed) {
      return res.status(422).json({
        message: "Application does not meet eligibility criteria.",
        breStatus: "FAILED",
        reasons: bre.reasons,
      });
    }

    // Reuse an existing DRAFT for this user if present, else create one.
    let application = await Application.findOne({
      user: req.user!._id,
      status: ApplicationStatus.DRAFT,
    });

    if (application) {
      application.fullName = fullName;
      application.pan = pan.toUpperCase();
      application.dob = new Date(dob);
      application.monthlySalary = monthlySalary;
      application.employmentMode = employmentMode;
      application.breStatus = "PASSED";
      application.breReasons = [];
      await application.save();
    } else {
      application = await Application.create({
        user: req.user!._id,
        fullName,
        pan: pan.toUpperCase(),
        dob: new Date(dob),
        monthlySalary,
        employmentMode,
        breStatus: "PASSED",
        breReasons: [],
        status: ApplicationStatus.DRAFT,
      });
    }

    res.status(200).json({ message: "Eligibility check passed.", breStatus: "PASSED", application });
  } catch (err: any) {
    res.status(500).json({ message: "Failed to process personal details.", error: err.message });
  }
};

// Step 3: Upload salary slip against the borrower's DRAFT application.
export const uploadSalarySlip = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded." });
    }
    const application = await Application.findOne({
      user: req.user!._id,
      status: ApplicationStatus.DRAFT,
    });
    if (!application) {
      return res.status(404).json({ message: "Complete personal details before uploading a salary slip." });
    }

    application.salarySlipUrl = `/uploads/${req.file.filename}`;
    application.salarySlipOriginalName = req.file.originalname;
    await application.save();

    res.json({ message: "Salary slip uploaded.", application });
  } catch (err: any) {
    res.status(500).json({ message: "Upload failed.", error: err.message });
  }
};

// Live calculation preview for the sliders (no persistence).
export const previewLoanCalc = async (req: AuthRequest, res: Response) => {
  const principal = Number(req.query.amount);
  const tenureDays = Number(req.query.tenure);
  const errors = validateLoanConfig(principal, tenureDays);
  if (errors.length) {
    return res.status(400).json({ message: "Invalid loan configuration.", errors });
  }
  res.json(calculateLoan(principal, tenureDays));
};

// Step 4: Finalize loan config and apply -> status APPLIED.
export const applyForLoan = async (req: AuthRequest, res: Response) => {
  try {
    const { loanAmount, tenureDays } = req.body;
    const errors = validateLoanConfig(loanAmount, tenureDays);
    if (errors.length) {
      return res.status(400).json({ message: "Invalid loan configuration.", errors });
    }

    const application = await Application.findOne({
      user: req.user!._id,
      status: ApplicationStatus.DRAFT,
    });
    if (!application) {
      return res.status(404).json({ message: "No eligible draft application found." });
    }
    if (!application.salarySlipUrl) {
      return res.status(400).json({ message: "Please upload your salary slip before applying." });
    }

    const calc = calculateLoan(loanAmount, tenureDays);
    application.loanAmount = loanAmount;
    application.tenureDays = tenureDays;
    application.simpleInterest = calc.simpleInterest;
    application.totalRepayment = calc.totalRepayment;
    application.outstandingAmount = calc.totalRepayment;
    application.status = ApplicationStatus.APPLIED;
    application.appliedAt = new Date();
    await application.save();

    res.status(201).json({ message: "Loan application submitted.", application });
  } catch (err: any) {
    res.status(500).json({ message: "Failed to apply for loan.", error: err.message });
  }
};
