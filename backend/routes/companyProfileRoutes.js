import express from "express";

import {
    getCompanyProfile,
    updateCompanyProfile,
    uploadPaymentQrCode,
    removePaymentQrCode,
} from "../controllers/companyProfileController.js";

import { protectAdmin } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", protectAdmin, getCompanyProfile);
router.put("/", protectAdmin, updateCompanyProfile);

// Payment QR upload / replace
router.post(
    "/payment-qr",
    protectAdmin,
    upload.single("qrCode"),
    uploadPaymentQrCode
);

// Payment QR remove
router.delete(
    "/payment-qr",
    protectAdmin,
    removePaymentQrCode
);

export default router;