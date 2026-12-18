
import express from "express";
import mongoose from "mongoose";
import Skill from "../models/Skill.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

const demoSkills = [
    {
        title: "React Development",
        category: "Web Development",
        description: "Learn React components and hooks."
    },
    {
        title: "Python Programming",
        category: "Programming",
        description: "Learn Python from basics."
    },
    {
        title: "Java Programming",
        category: "Programming",
        description: "Learn Java and OOP concepts."
    },
    {
        title: "JavaScript",
        category: "Programming",
        description: "Learn modern JavaScript."
    },
    {
        title: "HTML & CSS",
        category: "Web Development",
        description: "Build beautiful web pages."
    },
    {
        title: "Node.js",
        category: "Web Development",
        description: "Learn backend development."
    },
    {
        title: "MongoDB",
        category: "Programming",
        description: "Learn database management."
    },
    {
        title: "UI/UX Design",
        category: "Design",
        description: "Learn user interface design."
    },
    {
        title: "Graphic Design",
        category: "Design",
        description: "Learn creative graphic design."
    },
    {
        title: "Digital Marketing",
        category: "Marketing",
        description: "Learn online marketing basics."
    }
];

// GET ALL SKILLS - Explore Skills
router.get("/", async (req, res) => {
    try {
        const skills = await Skill.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: skills.length,
            skills
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET LOGGED-IN USER SKILLS - My Skills
router.get("/my", protect, async (req, res) => {
    try {
        const skills = await Skill.find({
            user: req.user._id
        })
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: skills.length,
            skills
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ADD 10 DEMO SKILLS
router.post("/seed-demo", protect, async (req, res) => {
    try {
        for (const item of demoSkills) {
            await Skill.updateOne(
                {
                    title: item.title,
                    user: req.user._id
                },
                {
                    $setOnInsert: {
                        ...item,
                        type: "Teaching",
                        user: req.user._id
                    }
                },
                {
                    upsert: true
                }
            );
        }

        const skills = await Skill.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "10 demo skills added successfully!",
            skills
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ADD NEW SKILL
router.post("/", protect, async (req, res) => {
    try {
        const { title, category, type, description } = req.body;

        if (!title?.trim() || !category?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Title and category are required."
            });
        }

        if (
            type &&
            !["Teaching", "Learning", "Both"].includes(type)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid skill type."
            });
        }

        const skill = await Skill.create({
            title: title.trim(),
            category: category.trim(),
            description: description || "",
            type: type || "Both",
            user: req.user._id
        });

        await skill.populate("user", "name email");

        res.status(201).json({
            success: true,
            message: "Skill added successfully!",
            skill
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE OWN SKILL
router.delete("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid skill ID."
            });
        }

        const skill = await Skill.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Skill not found or unauthorized."
            });
        }

        res.status(200).json({
            success: true,
            message: "Skill deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
