import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db";
import studentRoutes from "./routes/studentRoutes";

dotenv.config();
const app = express();

app.use(express.json());

app.use("/api", studentRoutes);

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentsDB";
connectDB(MONGO_URI);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});
