import express from "express";
import { signup, login, updateProfile, resetPassword } from "../controllers/authController";
import { auth } from "../middlewares/auth";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.put("/profile", auth, updateProfile); // only logged-in users
router.post("/reset-password", resetPassword); // verifies secret question

export default router;
