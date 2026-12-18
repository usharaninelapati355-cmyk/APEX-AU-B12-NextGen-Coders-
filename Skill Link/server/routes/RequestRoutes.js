
import express from "express";
import mongoose from "mongoose";
import SkillRequest from "../models/SkillRequest.js";
import Skill from "../models/Skill.js";
import Notification from "../models/Notification.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL INCOMING AND OUTGOING REQUESTS
router.get("/", protect, async (req, res) => {
    try {
        const requests = await SkillRequest.find({
            $or: [
                { sender: req.user._id },
                { receiver: req.user._id }
            ]
        })
            .populate("sender", "name email")
            .populate("receiver", "name email")
            .populate("skill", "title category")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            requests
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch requests",
            error: error.message
        });
    }
});


// SEND SKILL REQUEST
router.post("/", protect, async (req, res) => {
    try {
        const { skill: skillId, message } = req.body;

        // Validate skill ID
        if (!skillId || !mongoose.isValidObjectId(skillId)) {
            return res.status(400).json({
                success: false,
                message: "Valid skill ID is required"
            });
        }

        // Find skill
        const skill = await Skill.findById(skillId);

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Skill not found"
            });
        }

        // Prevent requesting own skill
        if (skill.user.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot request your own skill"
            });
        }

        // Prevent duplicate requests (Pending, Accepted, Rejected)
        const existingRequest = await SkillRequest.findOne({
            sender: req.user._id,
            skill: skillId
        });

        if (existingRequest) {
            return res.status(409).json({
                success: false,
                message: "You already requested this skill."
            });
        }

        // Create request
        const request = await SkillRequest.create({
            sender: req.user._id,
            receiver: skill.user,
            skill: skill._id,
            message: message || "",
            status: "Pending"
        });

        // Create notification for skill owner
        await Notification.create({
            user: skill.user,
            title: "New Skill Request",
            message: `${req.user.name} sent you a skill request for ${skill.title}`,
            type: "info"
        });

        // Populate request details
        const populatedRequest = await SkillRequest.findById(request._id)
            .populate("sender", "name email")
            .populate("receiver", "name email")
            .populate("skill", "title category");

        res.status(201).json({
            success: true,
            message: "Request sent successfully",
            request: populatedRequest
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to send request",
            error: error.message
        });
    }
});


// ACCEPT OR REJECT REQUEST
router.patch("/:id", protect, async (req, res) => {
    try {
        // Validate request ID
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID"
            });
        }

        const { status } = req.body;

        // Validate status
        if (!["Accepted", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Accepted or Rejected"
            });
        }

        // Find request
        const request = await SkillRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Request not found"
            });
        }

        // Only receiver can accept or reject
        if (request.receiver.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Only the receiver can update this request"
            });
        }

        // Prevent updating processed requests
        if (request.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "Request already processed"
            });
        }

        // Update request status
        request.status = status;
        await request.save();

        // Notify sender
        await Notification.create({
            user: request.sender,
            title: `Request ${status}`,
            message: `Your skill request was ${status.toLowerCase()}`,
            type: status === "Accepted" ? "success" : "warning"
        });

        // Return updated request
        const updatedRequest = await SkillRequest.findById(request._id)
            .populate("sender", "name email")
            .populate("receiver", "name email")
            .populate("skill", "title category");

        res.status(200).json({
            success: true,
            message: `Request ${status.toLowerCase()} successfully`,
            request: updatedRequest
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to update request",
            error: error.message
        });
    }
});

export default router;
