import express from "express";
import {
  getReminders,
  createReminder,
  updateReminder,
  deleteReminder
} from "../controllers/reminderController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:tripId", verifyToken, getReminders);
router.post("/", verifyToken, createReminder);
router.patch("/:id", verifyToken, updateReminder);
router.delete("/:id", verifyToken, deleteReminder);

export default router;