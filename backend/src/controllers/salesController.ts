import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import User from "../models/User";
import Application from "../models/Application";
import { ApplicationStatus, Role } from "../types";

// Leads = borrowers who have signed up but have not yet reached APPLIED status.
// i.e. no application at all, OR their latest application is still DRAFT (BRE passed,
// personal details/upload/loan-config in progress but not submitted).
export const getLeads = async (_req: AuthRequest, res: Response) => {
  const borrowers = await User.find({ role: Role.BORROWER }).select("name email phone createdAt").lean();

  const applications = await Application.find({ user: { $in: borrowers.map((b) => b._id) } })
    .sort({ createdAt: -1 })
    .lean();

  const latestByUser = new Map<string, (typeof applications)[number]>();
  for (const app of applications) {
    const key = app.user.toString();
    if (!latestByUser.has(key)) latestByUser.set(key, app);
  }

  const leads = borrowers
    .map((b) => {
      const latest = latestByUser.get(b._id.toString());
      return {
        ...b,
        applicationStage: latest ? latest.status : "NOT_STARTED",
        breStatus: latest?.breStatus ?? null,
      };
    })
    .filter((b) => !b.applicationStage || b.applicationStage === ApplicationStatus.DRAFT || b.applicationStage === "NOT_STARTED");

  res.json({ count: leads.length, leads });
};
