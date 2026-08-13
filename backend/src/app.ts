import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes";
import auditRoutes from "./routes/audit.routes";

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

app.use("/api/auth", authRoutes);
app.use("/api/audit", auditRoutes);

export default app;