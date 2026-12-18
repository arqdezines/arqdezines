
import mongoose from "mongoose";

const invoiceItemSchema = new mongoose.Schema(
    {
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 300,
        },
        quantity: {
            type: Number,
            required: true,
            min: 0.01,
        },
        unit: {
            type: String,
            trim: true,
            default: "Nos",
        },
        rate: {
            type: Number,
            required: true,
            min: 0,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { _id: true }
);

const invoiceSchema = new mongoose.Schema(
    {
        invoiceNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        clientProject: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ClientProject",
            required: true,
            index: true,
        },

        invoiceType: {
            type: String,
            enum: ["advance", "progress", "final"],
            required: true,
        },

        customerDetails: {
            name: { type: String, required: true, trim: true },
            phone: { type: String, required: true, trim: true },
            email: { type: String, default: "" },
            address: { type: String, default: "" },
        },

        projectDetails: {
            projectName: { type: String, required: true },
            projectNumber: { type: String, required: true },
        },

        items: {
            type: [invoiceItemSchema],
            validate: {
                validator: (items) => items.length > 0,
                message: "At least one invoice item is required.",
            },
        },

        issueDate: {
            type: Date,
            required: true,
            default: Date.now,
        },

        dueDate: {
            type: Date,
            default: null,
        },

        subtotal: {
            type: Number,
            required: true,
            min: 0,
        },

        discount: {
            type: {
                type: String,
                enum: ["percentage", "fixed"],
                default: "percentage",
            },
            value: { type: Number, default: 0, min: 0 },
            amount: { type: Number, default: 0, min: 0 },
        },

        taxableAmount: {
            type: Number,
            required: true,
            min: 0,
        },

        gst: {
            rate: { type: Number, default: 0, min: 0, max: 100 },
            amount: { type: Number, default: 0, min: 0 },
        },

        grandTotal: {
            type: Number,
            required: true,
            min: 0,
        },

        paidAmount: {
            type: Number,
            default: 0,
            min: 0,
        },

        balanceDue: {
            type: Number,
            required: true,
            min: 0,
        },

        status: {
            type: String,
            enum: ["draft", "issued", "cancelled"],
            default: "draft",
            index: true,
        },

        paymentStatus: {
            type: String,
            enum: ["unpaid", "partially-paid", "paid"],
            default: "unpaid",
            index: true,
        },
                // INTERNAL APPROVAL WORKFLOW
        approvalStatus: {
            type: String,
            enum: ["draft", "pending", "approved", "rejected"],
            default: "draft",
            index: true,
        },

        submittedAt: {
            type: Date,
            default: null,
        },

        approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            default: null,
        },

        approvedAt: {
            type: Date,
            default: null,
        },

        rejectionReason: {
            type: String,
            default: "",
            maxlength: 1000,
        },

        // DOCUMENT VERSIONING
        version: {
            type: Number,
            default: 1,
            min: 1,
        },

        // APPROVAL AUDIT HISTORY
        approvalHistory: [
            {
                action: {
                    type: String,
                    enum: [
                        "submitted",
                        "approved",
                        "rejected",
                        "resubmitted",
                    ],
                    required: true,
                },

                performedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Admin",
                    required: true,
                },

                performedAt: {
                    type: Date,
                    default: Date.now,
                },

                version: {
                    type: Number,
                    required: true,
                },

                reason: {
                    type: String,
                    default: "",
                    maxlength: 1000,
                },
            },
        ],

        notes: {
            type: String,
            default: "",
            maxlength: 5000,
        },

        termsAndConditions: {
            type: String,
            default: "",
            maxlength: 5000,
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

invoiceSchema.index({ clientProject: 1, createdAt: -1 });
invoiceSchema.index({ status: 1, createdAt: -1 });
invoiceSchema.index({ dueDate: 1 });
invoiceSchema.index({
    approvalStatus: 1,
    createdAt: -1,
});

const Invoice = mongoose.model("Invoice", invoiceSchema);

export default Invoice;
