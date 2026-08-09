import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import Application from "../models/Application";
import { ApplicationStatus } from "../types";

// All applications currently awaiting sanction review.
export const getAppliedLoans = async (_req: AuthRequest, res: Response) => {
  const applications = await Application.find({ status: ApplicationStatus.APPLIED })
    .populate("user", "name email phone")
    .sort({ appliedAt: 1 });
  res.json({ count: applications.length, applications });
};

export const getApplicationById = async (req: AuthRequest, res: Response) => {
  const application = await Application.findById(req.params.id).populate("user", "name email phone");
  if (!application) return res.status(404).json({ message: "Application not found." });
  res.json({ application });
};

export const approveApplication = async (req: AuthRequest, res: Response) => {
  const application = await Application.findById(req.params.id);
  if (!application) return res.status(404).json({ message: "Application not found." });
  if (application.status !== ApplicationStatus.APPLIED) {
    return res.status(409).json({ message: `Cannot sanction an application in status ${application.status}.` });
  }

  application.status = ApplicationStatus.SANCTIONED;
  application.sanctionedBy = req.user!._id;
  application.sanctionedAt = new Date();
  await application.save();

  res.json({ message: "Application sanctioned.", application });
};

export const rejectApplication = async (req: AuthRequest, res: Response) => {
  const { reason } = req.body;
  if (!reason || !reason.trim()) {
    return res.status(400).json({ message: "A rejection reason is required." });
  }

  const application = await Application.findById(req.params.id);
  if (!application) return res.status(404).json({ message: "Application not found." });
  if (application.status !== ApplicationStatus.APPLIED) {
    return res.status(409).json({ message: `Cannot reject an application in status ${application.status}.` });
  }

  application.status = ApplicationStatus.REJECTED;
  application.rejectionReason = reason.trim();
  application.sanctionedBy = req.user!._id;
  application.sanctionedAt = new Date();
  await application.save();

  res.json({ message: "Application rejected.", application });
};
