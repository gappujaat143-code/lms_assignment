import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import Application from "../models/Application";
import Payment from "../models/Payment";
import { ApplicationStatus } from "../types";

// All active (disbursed, not yet closed) loans.
export const getActiveLoans = async (_req: AuthRequest, res: Response) => {
  const applications = await Application.find({ status: ApplicationStatus.DISBURSED })
    .populate("user", "name email phone")
    .sort({ disbursedAt: 1 });
  res.json({ count: applications.length, applications });
};

// Single application lookup for the detail/manage view. Not restricted to DISBURSED
// only, since a loan that was just fully repaid (auto-closed by recordPayment below)
// must still be viewable here to show its final "CLOSED" state and payment history.
export const getApplicationById = async (req: AuthRequest, res: Response) => {
  const application = await Application.findById(req.params.id).populate("user", "name email phone");
  if (!application) return res.status(404).json({ message: "Application not found." });
  if (![ApplicationStatus.DISBURSED, ApplicationStatus.CLOSED].includes(application.status)) {
    return res.status(404).json({ message: "This loan is not under collection." });
  }
  res.json({ application });
};

export const getPaymentsForApplication = async (req: AuthRequest, res: Response) => {
  const payments = await Payment.find({ application: req.params.id }).sort({ date: -1 });
  res.json({ payments });
};

export const recordPayment = async (req: AuthRequest, res: Response) => {
  try {
    const { utrNumber, amount, date } = req.body;

    if (!utrNumber || !utrNumber.trim()) {
      return res.status(400).json({ message: "UTR number is required." });
    }
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Payment amount must be greater than 0." });
    }
    if (!date) {
      return res.status(400).json({ message: "Payment date is required." });
    }

    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: "Application not found." });
    if (application.status !== ApplicationStatus.DISBURSED) {
      return res.status(409).json({ message: `Cannot record payment on a loan in status ${application.status}.` });
    }

    const outstanding = (application.totalRepayment || 0) - application.totalPaid;
    if (amount > outstanding) {
      return res.status(400).json({
        message: `Payment amount (₹${amount}) exceeds outstanding balance (₹${outstanding.toFixed(2)}).`,
      });
    }

    // UTR uniqueness is also enforced at the DB level (unique index); this check
    // gives a clean 409 instead of a raw duplicate-key error.
    const existing = await Payment.findOne({ utrNumber: utrNumber.trim() });
    if (existing) {
      return res.status(409).json({ message: "This UTR number has already been used for a payment." });
    }

    const payment = await Payment.create({
      application: application._id,
      utrNumber: utrNumber.trim(),
      amount,
      date: new Date(date),
      recordedBy: req.user!._id,
    });

    application.totalPaid += amount;
    application.outstandingAmount = (application.totalRepayment || 0) - application.totalPaid;

    if (application.outstandingAmount <= 0) {
      application.outstandingAmount = 0;
      application.status = ApplicationStatus.CLOSED;
      application.closedAt = new Date();
    }
    await application.save();

    res.status(201).json({ message: "Payment recorded.", payment, application });
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "This UTR number has already been used for a payment." });
    }
    res.status(500).json({ message: "Failed to record payment.", error: err.message });
  }
};
