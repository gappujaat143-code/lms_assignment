import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import path from "path";

import authRoutes from "./routes/authRoutes";
import borrowerRoutes from "./routes/borrowerRoutes";
import salesRoutes from "./routes/salesRoutes";
import sanctionRoutes from "./routes/sanctionRoutes";
import disbursementRoutes from "./routes/disbursementRoutes";
import collectionRoutes from "./routes/collectionRoutes";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded salary slips
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/borrower", borrowerRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/sanction", sanctionRoutes);
app.use("/api/disbursement", disbursementRoutes);
app.use("/api/collection", collectionRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Central error handler (e.g. multer file-size/type errors)
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error." });
});

export default app;
