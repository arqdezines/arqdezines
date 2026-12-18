
import express from "express";

import { protectAdmin } from "../middleware/authMiddleware.js";

import {
    getPublishedProjects,
    getPublishedProjectBySlug,
    getAllAdminProjects,
    createProject,
    updateProject,
    toggleProjectPublish,
    deleteProject,
} from "../controllers/projectController.js";

const router = express.Router();

// Public routes
router.get("/", getPublishedProjects);
router.get("/:slug", getPublishedProjectBySlug);

// Protected admin routes
router.get("/admin/all", protectAdmin, getAllAdminProjects);
router.post("/", protectAdmin, createProject);
router.patch("/:id", protectAdmin, updateProject);
router.patch("/:id/publish", protectAdmin, toggleProjectPublish);
router.delete("/:id", protectAdmin, deleteProject);

export default router;
