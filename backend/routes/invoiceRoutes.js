
import express from "express";

import {
    protectAdmin,
    authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
    createInvoice,
    getAllInvoices,
    getInvoiceById,
    updateInvoice,
    issueInvoice,
    cancelInvoice,
    submitInvoiceForApproval,
    approveInvoice,
    rejectInvoice,
} from "../controllers/invoiceController.js";

const router = express.Router();

// All invoice routes require admin authentication.
router.use(protectAdmin);

// Create invoice
router.post("/", createInvoice);

// Get all invoices
router.get("/", getAllInvoices);

// Get single invoice
router.get("/:id", getInvoiceById);

// Update draft invoice
router.patch("/:id", updateInvoice);

// Issue invoice
router.patch("/:id/issue", issueInvoice);

// Cancel invoice
router.patch("/:id/cancel", cancelInvoice);

// Submit invoice for approval: Admin or Receptionist
router.patch(
    "/:id/submit",
    authorizeRoles("admin", "receptionist"),
    submitInvoiceForApproval
);

// Approve invoice: Admin only
router.patch(
    "/:id/approve",
    authorizeRoles("admin"),
    approveInvoice
);

// Reject invoice: Admin only
router.patch(
    "/:id/reject",
    authorizeRoles("admin"),
    rejectInvoice
);

export default router;
