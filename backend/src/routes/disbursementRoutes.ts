import { Router } from "express";
import { protect, authorize } from "../middleware/auth";
import { Role } from "../types";
import { getSanctionedLoans, disburseLoan } from "../controllers/disbursementController";

const router = Router();
router.use(protect, authorize(Role.DISBURSEMENT));

router.get("/applications", getSanctionedLoans);
router.patch("/applications/:id/disburse", disburseLoan);

export default router;
