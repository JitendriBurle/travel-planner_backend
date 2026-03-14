import express from "express";
import {
  getTrips,
  getTripById,
  createTrip,
  deleteTrip
} from "../controllers/tripController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", verifyToken, getTrips);

router.get("/:id", verifyToken, getTripById);

router.post("/", verifyToken, createTrip);

router.delete("/:id", verifyToken, deleteTrip);

export default router;