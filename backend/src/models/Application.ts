import mongoose, { Schema, Document, Types } from "mongoose";
import { ApplicationStatus, EmploymentMode } from "../types";

export interface IApplication extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;

  // Step 2 - personal details
  fullName: string;
  pan: string;
  dob: Date;
  monthlySalary: number;
  employmentMode: EmploymentMode;

  // BRE result
  breStatus: "PASSED" | "FAILED";
  breReasons: string[];

  // Step 3
  salarySlipUrl?: string;
  salarySlipOriginalName?: string;

  // Step 4 - loan config
  loanAmount?: number;
  tenureDays?: number;
  interestRate: number;
  simpleInterest?: number;
  totalRepayment?: number;

  // Lifecycle
  status: ApplicationStatus;
  appliedAt?: Date;

  sanctionedBy?: Types.ObjectId;
  sanctionedAt?: Date;
  rejectionReason?: string;

  disbursedBy?: Types.ObjectId;
  disbursedAt?: Date;

  totalPaid: number;
  outstandingAmount?: number;
  closedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },

    fullName: { type: String, required: true },
    pan: { type: String, required: true, uppercase: true },
    dob: { type: Date, required: true },
    monthlySalary: { type: Number, required: true },
    employmentMode: {
      type: String,
      enum: Object.values(EmploymentMode),
      required: true,
    },

    breStatus: { type: String, enum: ["PASSED", "FAILED"], required: true },
    breReasons: [{ type: String }],

    salarySlipUrl: String,
    salarySlipOriginalName: String,

    loanAmount: { type: Number, min: 50000, max: 500000 },
    tenureDays: { type: Number, min: 30, max: 365 },
    interestRate: { type: Number, default: 12 },
    simpleInterest: Number,
    totalRepayment: Number,

    status: {
      type: String,
      enum: Object.values(ApplicationStatus),
      default: ApplicationStatus.DRAFT,
    },
    appliedAt: Date,

    sanctionedBy: { type: Schema.Types.ObjectId, ref: "User" },
    sanctionedAt: Date,
    rejectionReason: String,

    disbursedBy: { type: Schema.Types.ObjectId, ref: "User" },
    disbursedAt: Date,

    totalPaid: { type: Number, default: 0 },
    outstandingAmount: Number,
    closedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model<IApplication>("Application", ApplicationSchema);
