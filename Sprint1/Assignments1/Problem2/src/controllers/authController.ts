import { Request, Response } from "express";
import User from "../models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";

// Signup
export const signup = async (req: Request, res: Response) => {
  const { name, email, password, secretQuestion, secretAnswer } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const hashedAnswer = await bcrypt.hash(secretAnswer, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      secretQuestion,
      secretAnswer: hashedAnswer,
    });

    res.status(201).json({ message: "User created", userId: user._id });
  } catch (err) {
    res.status(500).json({ error: err });
  }
};

// Login
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err });
  }
};

// Update Profile (except email)
export const updateProfile = async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const { name, password, secretQuestion, secretAnswer } = req.body;

  try {
    const updates: any = { name };
    if (password) updates.password = await bcrypt.hash(password, 10);
    if (secretQuestion && secretAnswer)
      updates.secretQuestion = secretQuestion,
      updates.secretAnswer = await bcrypt.hash(secretAnswer, 10);

    const updatedUser = await User.findByIdAndUpdate(userId, updates, { new: true, select: "-password -secretAnswer" });
    res.json({ message: "Profile updated", user: updatedUser });
  } catch (err) {
    res.status(500).json({ error: err });
  }
};

// Password Reset via Secret Question
export const resetPassword = async (req: Request, res: Response) => {
  const { email, secretAnswer, newPassword } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isAnswerCorrect = await bcrypt.compare(secretAnswer, user.secretAnswer);
    if (!isAnswerCorrect) return res.status(400).json({ message: "Incorrect secret answer" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (err) {
    res.status(500).json({ error: err });
  }
};
