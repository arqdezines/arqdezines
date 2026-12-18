
import mongoose from "mongoose";

import Payment from "../models/Payment.js";
import Invoice from "../models/Invoice.js";

import {
    createPaymentSchema,
    getPaymentsQuerySchema,
} from "../validators/paymentValidator.js";

// ==========================================
// PAYMENT NUMBER GENERATION
// ==========================================

const generatePaymentNumber = async () => {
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

        const paymentNumber = `ARQ-PAY-${datePart}-${randomPart}`;

        const exists = await Payment.exists({ paymentNumber });

        if (!exists) {
            return paymentNumber;
        }
    }

    throw new Error("Unable to generate payment number.");
};

// ==========================================
// CREATE PAYMENT
// ==========================================

export const createPayment = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const validation = createPaymentSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: validation.error.flatten(),
            });
        }

        const data = validation.data;

        if (!mongoose.Types.ObjectId.isValid(data.invoiceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID.",
            });
        }

        const paymentNumber = await generatePaymentNumber();

        let createdPayment;

        await session.withTransaction(async () => {
            const invoice = await Invoice.findById(
                data.invoiceId
            ).session(session);

            if (!invoice) {
                throw new Error("Invoice not found.");
            }

            if (invoice.status !== "issued") {
                throw new Error(
                    "Payment can only be recorded for issued invoices."
                );
            }

            const amount = Number(data.amount.toFixed(2));

            if (amount > invoice.balanceDue) {
                throw new Error(
                    "Payment amount cannot exceed the outstanding balance."
                );
            }

            const payment = new Payment({
                invoice: invoice._id,
                paymentNumber,
                amount,
                paymentDate: data.paymentDate
                    ? new Date(data.paymentDate)
                    : new Date(),
                paymentMode: data.paymentMode,
                transactionReference: data.transactionReference,
                notes: data.notes,
                receivedBy: req.admin._id,
            });

            await payment.save({ session });

            invoice.paidAmount = Number(
                (invoice.paidAmount + amount).toFixed(2)
            );

            invoice.balanceDue = Number(
                (invoice.grandTotal - invoice.paidAmount).toFixed(2)
            );

            invoice.paymentStatus =
                invoice.balanceDue <= 0
                    ? "paid"
                    : invoice.paidAmount > 0
                        ? "partially-paid"
                        : "unpaid";

            await invoice.save({ session });

            createdPayment = payment;
        });

        return res.status(201).json({
            success: true,
            message: "Payment recorded successfully.",
            data: createdPayment,
        });

    } catch (error) {
        console.error("Create payment error:", error);

        const clientErrors = [
            "Invoice not found.",
            "Payment can only be recorded for issued invoices.",
            "Payment amount cannot exceed the outstanding balance.",
        ];

        if (clientErrors.includes(error.message)) {
            return res.status(
                error.message === "Invoice not found." ? 404 : 400
            ).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to record payment.",
        });

    } finally {
        await session.endSession();
    }
};

// ==========================================
// GET PAYMENTS FOR AN INVOICE
// ==========================================

export const getInvoicePayments = async (req, res) => {
    try {
        const { invoiceId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(invoiceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID.",
            });
        }

        const invoice = await Invoice.findById(invoiceId);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found.",
            });
        }

        const payments = await Payment.find({
            invoice: invoiceId,
        })
            .populate("receivedBy", "name")
            .sort({ paymentDate: -1, createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: payments.length,
            data: payments,
        });

    } catch (error) {
        console.error("Get invoice payments error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch invoice payments.",
        });
    }
};

// ==========================================
// GET ALL PAYMENTS
// ==========================================

export const getAllPayments = async (req, res) => {
    try {
        const validation = getPaymentsQuerySchema.safeParse(
            req.query
        );

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid query parameters.",
                errors: validation.error.flatten(),
            });
        }

        const {
            page,
            limit,
            invoiceId,
            paymentMode,
        } = validation.data;

        const filter = {};

        if (invoiceId) {
            filter.invoice = invoiceId;
        }

        if (paymentMode) {
            filter.paymentMode = paymentMode;
        }

        const skip = (page - 1) * limit;

        const [payments, total] = await Promise.all([
            Payment.find(filter)
                .populate("invoice", "invoiceNumber customerDetails projectDetails grandTotal")
                .populate("receivedBy", "name")
                .sort({ paymentDate: -1, createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Payment.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: payments.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            data: payments,
        });

    } catch (error) {
        console.error("Get all payments error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch payments.",
        });
    }
};
