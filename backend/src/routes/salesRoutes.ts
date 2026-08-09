import { Router } from "express";
import { protect, authorize } from "../middleware/auth";
import { Role } from "../types";
import { getLeads } from "../controllers/salesController";

const router = Router();
router.use(protect, authorize(Role.SALES));

router.get("/leads", getLeads);

export default router;
