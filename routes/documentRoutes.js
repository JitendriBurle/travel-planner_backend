import express from "express";
import upload from "../middleware/upload.js";
import { verifyToken } from "../middleware/authMiddleware.js";

import {
  getDocuments,
  createDocument,
  deleteDocument,
  downloadDocument,
} from "../controllers/documentController.js";

const router = express.Router();

// IMPORTANT: specific routes must come before /:tripId to avoid conflicts
router.get("/download/:id", verifyToken, downloadDocument);

router.get("/:tripId", verifyToken, getDocuments);

router.post(
  "/",
  verifyToken,
  upload.single("file"),
  createDocument
);

router.delete("/:id", verifyToken, deleteDocument);

export default router;