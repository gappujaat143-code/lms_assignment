import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import Application from "../models/Application";
import { ApplicationStatus } from "../types";

// All sanctioned loans awaiting fund release.
export const getSanctionedLoans = async (_req: AuthRequest, res: Response) => {
  const applications = await Application.find({ status: ApplicationStatus.SANCTIONED })
    .populate("user", "name email phone")
    .sort({ sanctionedAt: 1 });
  res.json({ count: applications.length, applications });
};

export const disburseLoan = async (req: AuthRequest, res: Response) => {
  const application = await Application.findById(req.params.id);
  if (!application) return res.status(404).json({ message: "Application not found." });
  if (application.status !== ApplicationStatus.SANCTIONED) {
    return res.status(409).json({ message: `Cannot disburse an application in status ${application.status}.` });
  }

  application.status = ApplicationStatus.DISBURSED;
  application.disbursedBy = req.user!._id;
  application.disbursedAt = new Date();
  application.outstandingAmount = application.totalRepayment;
  await application.save();

  res.json({ message: "Loan disbursed.", application });
};
