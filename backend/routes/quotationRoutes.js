
import express from "express";

import {
    protectAdmin,
    authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
    createQuotation,
    getAllQuotations,
    getQuotationById,
    updateQuotation,
    updateQuotationStatus,
    deleteQuotation,
    submitQuotationForApproval,
    approveQuotation,
    rejectQuotation,
} from "../controllers/quotationController.js";

const router = express.Router();

// All quotation routes require authentication.
router.use(protectAdmin);

// Approval workflow
router.post(
    "/:id/submit-approval",
    authorizeRoles("admin", "receptionist"),
    submitQuotationForApproval
);

router.patch(
    "/:id/approve",
    authorizeRoles("admin"),
    approveQuotation
);

router.patch(
    "/:id/reject",
    authorizeRoles("admin"),
    rejectQuotation
);

// Existing quotation routes
router.post("/", createQuotation);
router.get("/", getAllQuotations);
router.get("/:id", getQuotationById);
router.patch("/:id", updateQuotation);
router.patch("/:id/status", updateQuotationStatus);
router.delete("/:id", deleteQuotation);

export default router;
