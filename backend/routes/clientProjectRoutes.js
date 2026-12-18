
import express from "express";

import { protectAdmin } from "../middleware/authMiddleware.js";

import {
    createClientProject,
    getAllClientProjects,
    getClientProjectById,
    updateClientProject,
    updateClientProjectStatus,
} from "../controllers/clientProjectController.js";

const router = express.Router();

// All client project routes require admin authentication.
router.use(protectAdmin);

// Create project from accepted quotation
router.post("/", createClientProject);

// Get all projects
router.get("/", getAllClientProjects);

// Get single project
router.get("/:id", getClientProjectById);

// Update project details
router.patch("/:id", updateClientProject);

// Update project status
router.patch("/:id/status", updateClientProjectStatus);

export default router;
