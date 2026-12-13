import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import multer from "multer";

import connectDB from "./config/db.js";
import documentRoutes from "./routes/documentRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.send("DocuSense API is running.");
});

app.use("/api/documents", documentRoutes);

// Handle upload errors, including file size and file type errors.
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message: error.code === "LIMIT_FILE_SIZE"
        ? "PDF must be 15 MB or smaller."
        : error.message
    });
  }

  if (error) {
    return res.status(400).json({
      message: error.message || "Request failed."
    });
  }

  next();
});

async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`DocuSense backend running at http://localhost:${PORT}`);
  });
}

startServer();
