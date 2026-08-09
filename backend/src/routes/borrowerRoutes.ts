import { Router } from "express";
import { protect, authorize } from "../middleware/auth";
import { Role } from "../types";
import { uploadSalarySlip as uploadMw, handleUploadError } from "../middleware/upload";
import {
  getMyApplication,
  submitPersonalDetails,
  uploadSalarySlip,
  previewLoanCalc,
  applyForLoan,
} from "../controllers/borrowerController";

const router = Router();

router.use(protect, authorize(Role.BORROWER));

router.get("/application", getMyApplication);
router.post("/personal-details", submitPersonalDetails);
router.post("/salary-slip", uploadMw.single("salarySlip"), handleUploadError, uploadSalarySlip);
router.get("/loan-preview", previewLoanCalc);
router.post("/apply", applyForLoan);

export default router;
