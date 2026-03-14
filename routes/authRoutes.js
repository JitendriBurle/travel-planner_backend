import express from "express";
import { signup, login, me, updateProfile } from "../controllers/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", verifyToken, me);
router.put("/update-profile", verifyToken, updateProfile);

export default router;