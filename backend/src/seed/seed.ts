import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { connectDB } from "../config/db";
import User from "../models/User";
import Application from "../models/Application";
import Payment from "../models/Payment";
import { Role } from "../types";

// Known credentials for the evaluator to log in as each role immediately.
// Password for every seeded account: Password@123
const SEED_USERS = [
  { name: "Ansh Admin", email: "admin@lms.test", role: Role.ADMIN },
  { name: "Sara Sales", email: "sales@lms.test", role: Role.SALES },
  { name: "Sam Sanction", email: "sanction@lms.test", role: Role.SANCTION },
  { name: "Diya Disbursement", email: "disbursement@lms.test", role: Role.DISBURSEMENT },
  { name: "Cara Collection", email: "collection@lms.test", role: Role.COLLECTION },
  { name: "Bobby Borrower", email: "borrower@lms.test", role: Role.BORROWER },
];

const PASSWORD = "Password@123";

const run = async () => {
  await connectDB();

  console.log("Clearing existing data...");
  await Promise.all([User.deleteMany({}), Application.deleteMany({}), Payment.deleteMany({})]);

  console.log("Creating seed users...");
  for (const u of SEED_USERS) {
    await User.create({ ...u, password: PASSWORD, phone: "9999999999" });
  }

  console.log("\nSeed complete. Login credentials (all roles):");
  console.table(SEED_USERS.map((u) => ({ role: u.role, email: u.email, password: PASSWORD })));

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
