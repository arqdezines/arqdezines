
import express from "express";
import { protectAdmin } from "../middleware/authMiddleware.js";

import {
    createWebsiteLead,
    createManualLead,
    getAllLeads,
    getLeadById,
    updateLeadStatus,
    addLeadNote,
    deleteLead,
    createLeadFollowUp,
    updateLeadFollowUp,
    getLeadFollowUps,
} from "../controllers/leadController.js";

const router = express.Router();

// Public
router.post("/", createWebsiteLead);

// Admin: create manual lead
router.post("/manual", protectAdmin, createManualLead);

// Admin: all leads
router.get("/", protectAdmin, getAllLeads);

// IMPORTANT: Specific route before /:id
router.get("/follow-ups", protectAdmin, getLeadFollowUps);

// Admin: individual lead
router.get("/:id", protectAdmin, getLeadById);
router.patch("/:id/status", protectAdmin, updateLeadStatus);
router.patch("/:id/notes", protectAdmin, addLeadNote);

// Follow-up management
router.post("/:id/follow-ups", protectAdmin, createLeadFollowUp);

router.patch(
    "/:id/follow-ups/:followUpId",
    protectAdmin,
    updateLeadFollowUp
);

// Delete
router.delete("/:id", protectAdmin, deleteLead);

export default router;
