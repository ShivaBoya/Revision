import express from "express";
import { signup, login } from "../controllers/authController";
import { auth, authorize } from "../middlewares/auth";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);

// Example protected route
router.get("/admin", auth, authorize(["admin"]), (req, res) => {
  res.json({ message: "Welcome admin!" });
});

router.get("/user", auth, authorize(["user", "admin"]), (req, res) => {
  res.json({ message: "Welcome user!" });
});

export default router;
