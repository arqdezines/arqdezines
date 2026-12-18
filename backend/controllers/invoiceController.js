
import mongoose from "mongoose";

import Invoice from "../models/Invoice.js";
import ClientProject from "../models/ClientProject.js";

import {
    createInvoiceSchema,
    updateInvoiceSchema,
} from "../validators/invoiceValidator.js";

// ==========================================
// INVOICE NUMBER GENERATION
// ==========================================

const generateInvoiceNumber = async () => {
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

        const invoiceNumber = `ARQ-INV-${datePart}-${randomPart}`;

        const exists = await Invoice.exists({ invoiceNumber });

        if (!exists) {
            return invoiceNumber;
        }
    }

    throw new Error("Unable to generate invoice number.");
};

// ==========================================
// INVOICE CALCULATION
// ==========================================

const calculateInvoiceTotals = (items, discount, gstRate) => {
    const subtotal = Number(
        items.reduce(
            (total, item) => total + item.quantity * item.rate,
            0
        ).toFixed(2)
    );

    const discountType = discount?.type || "percentage";
    const discountValue = discount?.value || 0;

    if (discountType === "percentage" && discountValue > 100) {
        throw new Error("Percentage discount cannot exceed 100%.");
    }

    let discountAmount =
        discountType === "percentage"
            ? (subtotal * discountValue) / 100
            : discountValue;

    if (discountAmount > subtotal) {
        throw new Error("Discount cannot exceed subtotal.");
    }

    discountAmount = Number(discountAmount.toFixed(2));

    const taxableAmount = Number(
        (subtotal - discountAmount).toFixed(2)
    );

    const gstAmount = Number(
        ((taxableAmount * gstRate) / 100).toFixed(2)
    );

    const grandTotal = Number(
        (taxableAmount + gstAmount).toFixed(2)
    );

    return {
        subtotal,
        discount: {
            type: discountType,
            value: discountValue,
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
// CREATE INVOICE
// ==========================================

export const createInvoice = async (req, res) => {
    try {
        const validation = createInvoiceSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: validation.error.flatten(),
            });
        }

        const data = validation.data;

        const project = await ClientProject.findById(
            data.clientProjectId
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Client project not found.",
            });
        }

        const invoiceItems = data.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            rate: item.rate,
            amount: Number(
                (item.quantity * item.rate).toFixed(2)
            ),
        }));

        const totals = calculateInvoiceTotals(
            invoiceItems,
            data.discount,
            data.gstRate
        );

        const issueDate = data.issueDate
            ? new Date(data.issueDate)
            : new Date();

        const dueDate = data.dueDate
            ? new Date(data.dueDate)
            : null;

        const invoiceNumber = await generateInvoiceNumber();

        const invoice = await Invoice.create({
            invoiceNumber,

            clientProject: project._id,

            invoiceType: data.invoiceType,

            customerDetails: {
                name: project.customerDetails.name,
                phone: project.customerDetails.phone,
                email: project.customerDetails.email || "",
                address: project.customerDetails.address || "",
            },

            projectDetails: {
                projectName: project.projectName,
                projectNumber: project.projectNumber,
            },

            items: invoiceItems,

            issueDate,
            dueDate,

            ...totals,

            paidAmount: 0,
            balanceDue: totals.grandTotal,

            status: "draft",
            paymentStatus: "unpaid",

            notes: data.notes,
            termsAndConditions: data.termsAndConditions,

            createdBy: req.admin._id,
        });

        return res.status(201).json({
            success: true,
            message: "Invoice created successfully.",
            data: invoice,
        });

    } catch (error) {
        console.error("Create invoice error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to create invoice.",
        });
    }
};

// ==========================================
// GET ALL INVOICES
// ==========================================

export const getAllInvoices = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            paymentStatus,
            search,
            clientProjectId,
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

        const filter = {};

        const allowedStatuses = [
            "draft",
            "issued",
            "cancelled",
        ];

        const allowedPaymentStatuses = [
            "unpaid",
            "partially-paid",
            "paid",
        ];

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid invoice status.",
                });
            }

            filter.status = status;
        }

        if (paymentStatus) {
            if (!allowedPaymentStatuses.includes(paymentStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment status.",
                });
            }

            filter.paymentStatus = paymentStatus;
        }

        if (clientProjectId) {
            if (!mongoose.Types.ObjectId.isValid(clientProjectId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid client project ID.",
                });
            }

            filter.clientProject = clientProjectId;
        }

        if (search?.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            filter.$or = [
                { invoiceNumber: searchRegex },
                { "customerDetails.name": searchRegex },
                { "customerDetails.phone": searchRegex },
                { "projectDetails.projectName": searchRegex },
                { "projectDetails.projectNumber": searchRegex },
            ];
        }

        const skip = (currentPage - 1) * perPage;

        const [invoices, total] = await Promise.all([
            Invoice.find(filter)
                .populate("clientProject", "projectName projectNumber status")
                .populate("createdBy", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(perPage)
                .lean(),

            Invoice.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: invoices.length,
            total,
            page: currentPage,
            totalPages: Math.ceil(total / perPage),
            data: invoices,
        });

    } catch (error) {
        console.error("Get invoices error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch invoices.",
        });
    }
};

// ==========================================
// GET INVOICE BY ID
// ==========================================

export const getInvoiceById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID.",
            });
        }

        const invoice = await Invoice.findById(req.params.id)
            .populate("clientProject", "projectName projectNumber status")
            .populate("createdBy", "name");

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: invoice,
        });

    } catch (error) {
        console.error("Get invoice error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch invoice.",
        });
    }
};

// ==========================================
// UPDATE INVOICE
// ==========================================

export const updateInvoice = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID.",
            });
        }

        const validation = updateInvoiceSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: validation.error.flatten(),
            });
        }

        const data = validation.data;

        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found.",
            });
        }

        if (invoice.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "Only draft invoices can be updated.",
            });
        }
        if (invoice.approvalStatus === "pending") {
            return res.status(400).json({
                success: false,
                message: "Invoice is pending approval and cannot be edited.",
            });
        }

        const updatedIssueDate =
            data.issueDate !== undefined
                ? new Date(data.issueDate)
                : invoice.issueDate;

        const updatedDueDate =
            data.dueDate !== undefined
                ? data.dueDate
                    ? new Date(data.dueDate)
                    : null
                : invoice.dueDate;

        if (
            updatedIssueDate &&
            updatedDueDate &&
            updatedDueDate < updatedIssueDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Due date cannot be before issue date.",
            });
        }

        const invoiceItems = data.items
            ? data.items.map((item) => ({
                description: item.description,
                quantity: item.quantity,
                unit: item.unit,
                rate: item.rate,
                amount: Number(
                    (item.quantity * item.rate).toFixed(2)
                ),
            }))
            : invoice.items;

        const discount = data.discount || invoice.discount;

        const gstRate =
            data.gstRate !== undefined
                ? data.gstRate
                : invoice.gst.rate;

        const totals = calculateInvoiceTotals(
            invoiceItems,
            discount,
            gstRate
        );

        if (data.invoiceType !== undefined) {
            invoice.invoiceType = data.invoiceType;
        }

        if (data.items !== undefined) {
            invoice.items = invoiceItems;
        }

        if (data.issueDate !== undefined) {
            invoice.issueDate = updatedIssueDate;
        }

        if (data.dueDate !== undefined) {
            invoice.dueDate = updatedDueDate;
        }

        if (data.discount !== undefined) {
            invoice.discount = data.discount;
        }

        if (data.gstRate !== undefined) {
            invoice.gst.rate = data.gstRate;
        }

        if (data.notes !== undefined) {
            invoice.notes = data.notes;
        }

        if (data.termsAndConditions !== undefined) {
            invoice.termsAndConditions = data.termsAndConditions;
        }

        invoice.subtotal = totals.subtotal;
        invoice.discount = totals.discount;
        invoice.taxableAmount = totals.taxableAmount;
        invoice.gst = totals.gst;
        invoice.grandTotal = totals.grandTotal;
        invoice.balanceDue = Number(
            (totals.grandTotal - invoice.paidAmount).toFixed(2)
        );
        // Increment version and invalidate previous approval.
        invoice.version = (invoice.version || 1) + 1;

        invoice.approvalStatus = "draft";
        invoice.submittedAt = null;
        invoice.approvedBy = null;
        invoice.approvedAt = null;
        invoice.rejectionReason = "";

        await invoice.save();

        return res.status(200).json({
            success: true,
            message: "Invoice updated successfully.",
            data: invoice,
        });

    } catch (error) {
        console.error("Update invoice error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to update invoice.",
        });
    }
};

// ==========================================
// ISSUE INVOICE
// ==========================================


export const issueInvoice = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID.",
            });
        }

        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found.",
            });
        }

        if (invoice.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "Only draft invoices can be issued.",
            });
        }

        // Approval is mandatory before issuing.
        if (invoice.approvalStatus !== "approved") {
            return res.status(403).json({
                success: false,
                message: "Invoice must be approved before it can be issued.",
            });
        }

        invoice.status = "issued";

        await invoice.save();

        return res.status(200).json({
            success: true,
            message: "Invoice issued successfully.",
            data: invoice,
        });

    } catch (error) {
        console.error("Issue invoice error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to issue invoice.",
        });
    }
};


// ==========================================
// CANCEL INVOICE
// ==========================================

export const cancelInvoice = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID.",
            });
        }

        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found.",
            });
        }

        if (invoice.status !== "issued") {
            return res.status(400).json({
                success: false,
                message: "Only issued invoices can be cancelled.",
            });
        }

        if (invoice.paidAmount > 0) {
            return res.status(400).json({
                success: false,
                message: "Invoice cannot be cancelled because payment has already been received.",
            });
        }

        invoice.status = "cancelled";

        await invoice.save();

        return res.status(200).json({
            success: true,
            message: "Invoice cancelled successfully.",
            data: invoice,
        });

    } catch (error) {
        console.error("Cancel invoice error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to cancel invoice.",
        });
    }
};

export const submitInvoiceForApproval = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID.",
            });
        }

        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found.",
            });
        }

        if (invoice.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "Only draft invoices can be submitted.",
            });
        }

        if (invoice.approvalStatus === "pending") {
            return res.status(400).json({
                success: false,
                message: "Invoice is already pending approval.",
            });
        }

        if (invoice.approvalStatus === "approved") {
            return res.status(400).json({
                success: false,
                message: "Invoice is already approved.",
            });
        }

        const action =
            invoice.approvalStatus === "rejected"
                ? "resubmitted"
                : "submitted";

        invoice.approvalStatus = "pending";
        invoice.submittedAt = new Date();
        invoice.approvedBy = null;
        invoice.approvedAt = null;
        invoice.rejectionReason = "";

        invoice.approvalHistory.push({
            action,
            performedBy: req.admin._id,
            performedAt: new Date(),
            version: invoice.version || 1,
        });

        await invoice.save();

        return res.status(200).json({
            success: true,
            message: "Invoice submitted for approval.",
            data: invoice,
        });

    } catch (error) {
        console.error("Submit invoice approval error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit invoice for approval.",
        });
    }
};

export const approveInvoice = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID.",
            });
        }

        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found.",
            });
        }

        if (invoice.approvalStatus !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending invoices can be approved.",
            });
        }

        invoice.approvalStatus = "approved";
        invoice.approvedBy = req.admin._id;
        invoice.approvedAt = new Date();
        invoice.rejectionReason = "";

        invoice.approvalHistory.push({
            action: "approved",
            performedBy: req.admin._id,
            performedAt: new Date(),
            version: invoice.version || 1,
        });

        await invoice.save();

        return res.status(200).json({
            success: true,
            message: "Invoice approved successfully.",
            data: invoice,
        });

    } catch (error) {
        console.error("Approve invoice error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to approve invoice.",
        });
    }
};

export const rejectInvoice = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID.",
            });
        }

        const reason = req.body.reason?.trim();

        if (!reason || reason.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "A rejection reason is required (maximum 1000 characters).",
            });
        }

        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found.",
            });
        }

        if (invoice.approvalStatus !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending invoices can be rejected.",
            });
        }

        invoice.approvalStatus = "rejected";
        invoice.approvedBy = null;
        invoice.approvedAt = null;
        invoice.rejectionReason = reason;

        invoice.approvalHistory.push({
            action: "rejected",
            performedBy: req.admin._id,
            performedAt: new Date(),
            version: invoice.version || 1,
            reason,
        });

        await invoice.save();

        return res.status(200).json({
            success: true,
            message: "Invoice rejected successfully.",
            data: invoice,
        });

    } catch (error) {
        console.error("Reject invoice error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to reject invoice.",
        });
    }
};

