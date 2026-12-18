
import mongoose from "mongoose";

import Quotation from "../models/Quotation.js";
import Lead from "../models/Lead.js";

import {
    createQuotationSchema,
    updateQuotationSchema,
    updateQuotationStatusSchema,
} from "../validators/quotationValidator.js";

// ==========================================
// FINANCIAL CALCULATION
// ==========================================

const roundAmount = (amount) =>
    Math.round((amount + Number.EPSILON) * 100) / 100;

const calculateQuotationTotals = (items, discount, gstRate) => {
    const calculatedItems = items.map((item) => {
        const quantity = Number(item.quantity);
        const rate = Number(item.rate);

        return {
            description: item.description,
            quantity,
            unit: item.unit || "Nos",
            rate,
            amount: roundAmount(quantity * rate),
        };
    });

    const subtotal = roundAmount(
        calculatedItems.reduce((total, item) => total + item.amount, 0)
    );

    let discountAmount = 0;

    if (discount.type === "percentage") {
        if (discount.value > 100) {
            throw new Error("Percentage discount cannot exceed 100%.");
        }

        discountAmount = subtotal * (discount.value / 100);
    } else {
        discountAmount = discount.value;
    }

    if (discountAmount > subtotal) {
        throw new Error("Discount cannot exceed subtotal.");
    }

    discountAmount = roundAmount(discountAmount);

    const taxableAmount = roundAmount(subtotal - discountAmount);

    const gstAmount = roundAmount(
        taxableAmount * (gstRate / 100)
    );

    const grandTotal = roundAmount(taxableAmount + gstAmount);

    return {
        items: calculatedItems,
        subtotal,
        discount: {
            type: discount.type,
            value: discount.value,
            amount: discountAmount,
        },
        taxableAmount,
        gst: {
            rate: gstRate,
            amount: gstAmount,
        },
        grandTotal,
    };
};

// ==========================================
// QUOTATION NUMBER GENERATION
// ==========================================

const generateQuotationNumber = async () => {
    const date = new Date();

    const datePart = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("");

    for (let attempt = 0; attempt < 5; attempt++) {
        const randomPart = Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

        const quotationNumber = `ARQ-${datePart}-${randomPart}`;

        const exists = await Quotation.exists({ quotationNumber });

        if (!exists) {
            return quotationNumber;
        }
    }

    throw new Error("Unable to generate quotation number.");
};

// ==========================================
// CREATE QUOTATION
// ==========================================

export const createQuotation = async (req, res) => {
    try {
        const validation = createQuotationSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: validation.error.flatten(),
            });
        }

        const data = validation.data;

        const lead = await Lead.findById(data.leadId);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found.",
            });
        }

        const discount = data.discount || {
            type: "percentage",
            value: 0,
        };

        const totals = calculateQuotationTotals(
            data.items,
            discount,
            data.gstRate
        );

        const quotationNumber = await generateQuotationNumber();

        const quotation = await Quotation.create({
            quotationNumber,

            lead: lead._id,

            customerDetails: {
                name: lead.name,
                phone: lead.phone,
                email: lead.email || "",
                address: lead.location || "",
            },

            projectDetails: {
                projectType: lead.projectType || "",
                service: lead.service || "",
                propertyType: lead.propertyType || "",
                location: lead.location || "",
                areaSqFt: lead.areaSqFt || 0,
                description: lead.requirements || "",
            },

            ...totals,

            validUntil: data.validUntil || null,

            termsAndConditions: data.termsAndConditions || "",

            createdBy: req.admin._id,
        });

        return res.status(201).json({
            success: true,
            message: "Quotation created successfully.",
            data: quotation,
        });

    } catch (error) {
        console.error("Create quotation error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to create quotation.",
        });
    }
};

// ==========================================
// GET ALL QUOTATIONS
// ==========================================

export const getAllQuotations = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            search,
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

        const filter = {};

        if (status) {
            const allowedStatuses = [
                "draft",
                "sent",
                "accepted",
                "rejected",
                "expired",
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid quotation status.",
                });
            }

            filter.status = status;
        }

        if (search?.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            filter.$or = [
                { quotationNumber: searchRegex },
                { "customerDetails.name": searchRegex },
                { "customerDetails.phone": searchRegex },
                { "customerDetails.email": searchRegex },
            ];
        }

        const skip = (currentPage - 1) * perPage;

        const [quotations, total] = await Promise.all([
            Quotation.find(filter)
                .populate("lead", "name phone email status")
                .populate("createdBy", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(perPage)
                .lean(),

            Quotation.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: quotations.length,
            total,
            page: currentPage,
            totalPages: Math.ceil(total / perPage),
            data: quotations,
        });

    } catch (error) {
        console.error("Get quotations error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch quotations.",
        });
    }
};

// ==========================================
// GET QUOTATION BY ID
// ==========================================

export const getQuotationById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quotation ID.",
            });
        }

        const quotation = await Quotation.findById(req.params.id)
            .populate("lead", "name phone email status")
            .populate("createdBy", "name");

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: "Quotation not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: quotation,
        });

    } catch (error) {
        console.error("Get quotation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch quotation.",
        });
    }
};

// ==========================================
// UPDATE QUOTATION
// ==========================================


export const updateQuotation = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quotation ID.",
            });
        }

        const validation = updateQuotationSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: validation.error.flatten(),
            });
        }

        const quotation = await Quotation.findById(req.params.id);

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: "Quotation not found.",
            });
        }

        // Only draft quotations can be edited.
        if (
            ["sent", "accepted", "rejected", "expired"].includes(quotation.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Sent or finalized quotations cannot be edited.",
            });
        }

        // Pending approval quotations cannot be edited.
        if (quotation.approvalStatus === "pending") {
            return res.status(400).json({
                success: false,
                message: "Quotation is pending approval and cannot be edited.",
            });
        }

        const data = validation.data;

        const items = data.items || quotation.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            rate: item.rate,
        }));

        const discount = data.discount || {
            type: quotation.discount.type,
            value: quotation.discount.value,
        };

        const gstRate = data.gstRate ?? quotation.gst.rate;

        const totals = calculateQuotationTotals(
            items,
            discount,
            gstRate
        );

        Object.assign(quotation, totals);

        if (data.validUntil !== undefined) {
            quotation.validUntil = data.validUntil;
        }

        if (data.termsAndConditions !== undefined) {
            quotation.termsAndConditions = data.termsAndConditions;
        }

        // Increment version and invalidate previous approval.
        quotation.version = (quotation.version || 1) + 1;
        quotation.approvalStatus = "draft";
        quotation.submittedAt = null;
        quotation.approvedBy = null;
        quotation.approvedAt = null;
        quotation.rejectionReason = "";

        await quotation.save();

        return res.status(200).json({
            success: true,
            message: "Quotation updated successfully. New approval is required.",
            data: quotation,
        });

    } catch (error) {
        console.error("Update quotation error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to update quotation.",
        });
    }
};


// ==========================================
// UPDATE QUOTATION STATUS
// ==========================================

export const updateQuotationStatus = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quotation ID.",
            });
        }

        const validation = updateQuotationStatusSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid quotation status.",
                errors: validation.error.flatten(),
            });
        }

        const quotation = await Quotation.findById(req.params.id);

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: "Quotation not found.",
            });
        }

        const newStatus = validation.data.status;

        // Only approved quotations can be sent to clients.
        if (
            newStatus === "sent" &&
            quotation.approvalStatus !== "approved"
        ) {
            return res.status(403).json({
                success: false,
                message: "Quotation must be approved before it can be sent.",
            });
        }

        // Only approved quotations can be marked as accepted.
        if (
            newStatus === "accepted" &&
            quotation.approvalStatus !== "approved"
        ) {
            return res.status(403).json({
                success: false,
                message: "Only approved quotations can be accepted.",
            });
        }


        if (["accepted", "rejected", "expired"].includes(quotation.status)) {
            return res.status(400).json({
                success: false,
                message: "This quotation has already reached a final status.",
            });
        }

        if (newStatus === "sent") {
            quotation.sentAt = new Date();
        }

        if (newStatus === "accepted") {
            quotation.acceptedAt = new Date();
        }

        if (newStatus === "rejected") {
            quotation.rejectedAt = new Date();
        }

        if (
            newStatus === "expired" &&
            quotation.validUntil &&
            quotation.validUntil >= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Quotation has not reached its expiry date.",
            });
        }

        quotation.status = newStatus;

        await quotation.save();

        return res.status(200).json({
            success: true,
            message: "Quotation status updated successfully.",
            data: quotation,
        });

    } catch (error) {
        console.error("Update quotation status error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update quotation status.",
        });
    }
};

// ==========================================
// DELETE QUOTATION
// ==========================================

export const deleteQuotation = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quotation ID.",
            });
        }

        const quotation = await Quotation.findById(req.params.id);

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: "Quotation not found.",
            });
        }

        if (quotation.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "Only draft quotations can be deleted.",
            });
        }

        await quotation.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Quotation deleted successfully.",
        });

    } catch (error) {
        console.error("Delete quotation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete quotation.",
        });
    }
};


// ==========================================
// SUBMIT QUOTATION FOR APPROVAL
// ==========================================


export const submitQuotationForApproval = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quotation ID.",
            });
        }

        const quotation = await Quotation.findById(id);

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: "Quotation not found.",
            });
        }

        if (quotation.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "Only draft quotations can be submitted for approval.",
            });
        }

        const lastAction =
            quotation.approvalHistory?.[
                quotation.approvalHistory.length - 1
            ]?.action;

        const action =
            lastAction === "rejected"
                ? "resubmitted"
                : "submitted";

        const now = new Date();

        const updatedQuotation = await Quotation.findOneAndUpdate(
            {
                _id: id,
                status: "draft",
                approvalStatus: { $in: ["draft", "rejected"] },
            },
            {
                $set: {
                    approvalStatus: "pending",
                    submittedAt: now,
                    approvedBy: null,
                    approvedAt: null,
                    rejectionReason: "",
                },
                $push: {
                    approvalHistory: {
                        action,
                        performedBy: req.admin._id,
                        performedAt: now,
                        version: quotation.version,
                    },
                },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedQuotation) {
            return res.status(409).json({
                success: false,
                message: "Quotation state changed. Please refresh and try again.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Quotation submitted for approval successfully.",
            data: updatedQuotation,
        });

    } catch (error) {
        console.error("Submit quotation approval error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit quotation for approval.",
        });
    }
};



// ==========================================
// APPROVE QUOTATION
// ADMIN ONLY
// ==========================================



export const approveQuotation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quotation ID.",
            });
        }

        const pendingQuotation = await Quotation.findOne({
            _id: id,
            approvalStatus: "pending",
        }).select("version");

        if (!pendingQuotation) {
            const exists = await Quotation.exists({ _id: id });

            return res.status(exists ? 409 : 404).json({
                success: false,
                message: exists
                    ? "Quotation is no longer pending approval."
                    : "Quotation not found.",
            });
        }

        const now = new Date();

        const quotation = await Quotation.findOneAndUpdate(
            {
                _id: id,
                approvalStatus: "pending",
                version: pendingQuotation.version,
            },
            {
                $set: {
                    approvalStatus: "approved",
                    approvedBy: req.admin._id,
                    approvedAt: now,
                    rejectionReason: "",
                },
                $push: {
                    approvalHistory: {
                        action: "approved",
                        performedBy: req.admin._id,
                        performedAt: now,
                        version: pendingQuotation.version,
                    },
                },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!quotation) {
            return res.status(409).json({
                success: false,
                message: "Quotation state changed. Please refresh and try again.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Quotation approved successfully.",
            data: quotation,
        });

    } catch (error) {
        console.error("Approve quotation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to approve quotation.",
        });
    }
};




// ==========================================
// REJECT QUOTATION
// ADMIN ONLY
// ==========================================


export const rejectQuotation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quotation ID.",
            });
        }

        const reason =
            typeof req.body.reason === "string"
                ? req.body.reason.trim()
                : "";

        if (!reason || reason.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Rejection reason is required and must not exceed 1000 characters.",
            });
        }

        const pendingQuotation = await Quotation.findOne({
            _id: id,
            approvalStatus: "pending",
        }).select("version");

        if (!pendingQuotation) {
            const exists = await Quotation.exists({ _id: id });

            return res.status(exists ? 409 : 404).json({
                success: false,
                message: exists
                    ? "Quotation is no longer pending approval."
                    : "Quotation not found.",
            });
        }

        const now = new Date();

        const quotation = await Quotation.findOneAndUpdate(
            {
                _id: id,
                approvalStatus: "pending",
                version: pendingQuotation.version,
            },
            {
                $set: {
                    approvalStatus: "rejected",
                    approvedBy: null,
                    approvedAt: null,
                    rejectionReason: reason,
                },
                $push: {
                    approvalHistory: {
                        action: "rejected",
                        performedBy: req.admin._id,
                        performedAt: now,
                        version: pendingQuotation.version,
                        reason,
                    },
                },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!quotation) {
            return res.status(409).json({
                success: false,
                message: "Quotation state changed. Please refresh and try again.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Quotation rejected successfully.",
            data: quotation,
        });

    } catch (error) {
        console.error("Reject quotation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to reject quotation.",
        });
    }
};

