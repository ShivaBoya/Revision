import { Router } from "express";
import { createStudent, getAllStudents, getStudentById } from "../controllers/studentController";

const router = Router();

router.post("/students", createStudent);
router.get("/students", getAllStudents);
router.get("/students/:id", getStudentById);

export default router;
