
import express from "express";

import {
    getPublishedServices,
    getPublishedServiceBySlug,
    getAllAdminServices,
    createService,
    updateService,
    toggleServicePublish,
    deleteService,
} from "../controllers/serviceController.js";

import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public
router.get("/", getPublishedServices);

// Admin
router.get("/admin/all", protectAdmin, getAllAdminServices);
router.post("/", protectAdmin, createService);
router.patch("/:id/publish", protectAdmin, toggleServicePublish);
router.patch("/:id", protectAdmin, updateService);
router.delete("/:id", protectAdmin, deleteService);

// Public detail
router.get("/:slug", getPublishedServiceBySlug);

export default router;
