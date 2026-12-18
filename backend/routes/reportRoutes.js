
import express from "express";

import { protectAdmin } from "../middleware/authMiddleware.js";

import {
    getReportSummary,
    getMonthlyRevenue,
    getPaymentMethodBreakdown,
    getInvoicePaymentReport
} from "../controllers/reportController.js";

const router = express.Router();

// All report routes require admin authentication.
router.use(protectAdmin);

// Get financial report summary
router.get("/summary", getReportSummary);

// Get monthly revenue
router.get("/monthly-revenue", getMonthlyRevenue);

// Get payment method breakdown
router.get("/payment-method-breakdown", getPaymentMethodBreakdown);

// Get invoice payment report
router.get("/invoice-payment-report", getInvoicePaymentReport);

export default router;
