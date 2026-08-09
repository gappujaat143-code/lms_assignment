import { Router } from "express";
import { protect, authorize } from "../middleware/auth";
import { Role } from "../types";
import {
  getAppliedLoans,
  getApplicationById,
  approveApplication,
  rejectApplication,
} from "../controllers/sanctionController";

const router = Router();
router.use(protect, authorize(Role.SANCTION));

router.get("/applications", getAppliedLoans);
router.get("/applications/:id", getApplicationById);
router.patch("/applications/:id/approve", approveApplication);
router.patch("/applications/:id/reject", rejectApplication);

export default router;
