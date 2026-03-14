import express from "express";

import {
  getExpenses,
  createExpense,
  deleteExpense,
  updateExpense
} from "../controllers/expenseController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();


router.get("/:tripId", verifyToken, getExpenses);
router.post("/", verifyToken, createExpense);
router.put("/:id", verifyToken, updateExpense);
router.delete("/:id", verifyToken, deleteExpense);


export default router;