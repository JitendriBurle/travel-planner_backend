import express from "express";
import {
  getPackingLists,
  getPackingItems,
  createPackingList,
  addItems,
  toggleItem,
  addCustomItem,
  deletePackingList,
  deletePackingItem,
} from "../controllers/packingController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:tripId", verifyToken, getPackingLists);
router.get("/items/:listId", verifyToken, getPackingItems);

router.post("/", verifyToken, createPackingList);
router.post("/items", verifyToken, addItems);
router.post("/items/custom", verifyToken, addCustomItem);

router.patch("/items/:id", verifyToken, toggleItem);

router.delete("/list/:id", verifyToken, deletePackingList);
router.delete("/items/:id", verifyToken, deletePackingItem);

export default router;