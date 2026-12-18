
import express from "express";
import cors from "cors";

import authRoutes from "./authRoutes.js";
import skillRoutes from "./SkillRoutes.js";
import requestRoutes from "./RequestRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import contactRoutes from "./contactRoutes.js";

import { notFound, errorHandler } from "../middleware/errorMiddleware.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to the Skill Link API",
        status: "Running"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/contact", contactRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
