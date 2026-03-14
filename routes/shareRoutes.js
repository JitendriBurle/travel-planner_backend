import express from "express";
import { shareTrip, getSharedTrip } from "../controllers/shareController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/:id", verifyToken, shareTrip);
router.get("/:token", getSharedTrip);

export default router;