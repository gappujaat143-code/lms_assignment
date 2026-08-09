import { Router } from "express";
import { protect, authorize } from "../middleware/auth";
import { Role } from "../types";
import {
  getActiveLoans,
  getApplicationById,
  getPaymentsForApplication,
  recordPayment,
} from "../controllers/collectionController";

const router = Router();
router.use(protect, authorize(Role.COLLECTION));

router.get("/applications", getActiveLoans);
router.get("/applications/:id", getApplicationById);
router.get("/applications/:id/payments", getPaymentsForApplication);
router.post("/applications/:id/payments", recordPayment);

export default router;
