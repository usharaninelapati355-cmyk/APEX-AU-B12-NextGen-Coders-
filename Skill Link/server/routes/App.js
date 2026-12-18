
import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import skillRoutes from "./routes/SkillRoutes.js";
import requestRoutes from "./routes/RequestRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";

import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Welcome API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to the Skill Link API",
    status: "Running"
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/contact", contactRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

export default app;
