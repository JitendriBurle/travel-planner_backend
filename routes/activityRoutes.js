import express from "express";
import {
  getActivities,
  createActivity,
  deleteActivity,
  updateActivity,
} from "../controllers/activityController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:tripId", verifyToken, getActivities);
router.post("/", verifyToken, createActivity);
router.put("/:id", verifyToken, updateActivity);
router.delete("/:id", verifyToken, deleteActivity);

export default router;