import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import dashboardRoutes from "./routes/dashboardRoutes";
import authRoutes from "./routes/auth.routes";
import outletRoutes from "./routes/outlet.routes";
import inventoryRoutes from "./routes/inventory.routes";
import staffRoutes from "./routes/staff.routes";
import salesRoutes from "./routes/sales.routes";
import marketingRoutes from "./routes/marketing.routes";
import auditRoutes from "./routes/audit.routes";
import intelligenceRoutes from "./routes/intelligence.routes";

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({
    message: "FranchiseOS Backend Running",
  });
});

app.use("/api/dashboard", dashboardRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/outlet", outletRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/marketing", marketingRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/intelligence", intelligenceRoutes);

export default app;