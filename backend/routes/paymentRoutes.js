
import express from "express";

import { protectAdmin } from "../middleware/authMiddleware.js";

import {
    createPayment,
    getInvoicePayments,
    getAllPayments,
} from "../controllers/paymentController.js";

const router = express.Router();

// All payment routes require admin authentication.
router.use(protectAdmin);

// Record a new payment
router.post("/", createPayment);

// Get all payments
router.get("/", getAllPayments);

// Get payment history for a specific invoice
router.get("/invoice/:invoiceId", getInvoicePayments);

export default router;
