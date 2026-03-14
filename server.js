import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import tripRoutes from "./routes/tripRoutes.js";
import reminderRoutes from "./routes/reminderRoutes.js";
import packingRoutes from "./routes/packingRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import shareRoutes from "./routes/shareRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js"; 
import documentRoutes from "./routes/documentRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/packing", packingRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/share", shareRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/recommendations", recommendationRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
