import express from "express";
import {
  getReviews,
  createReview,
  deleteReview
} from "../controllers/reviewController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:tripId", verifyToken, getReviews);
router.post("/", verifyToken, createReview);
router.delete("/:id", verifyToken, deleteReview);

export default router;