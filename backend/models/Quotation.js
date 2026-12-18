
import mongoose from "mongoose";

const quotationItemSchema = new mongoose.Schema(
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

const quotationSchema = new mongoose.Schema(
    {
        quotationNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        lead: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Lead",
            required: true,
            index: true,
        },

        customerDetails: {
            name: { type: String, required: true, trim: true },
            phone: { type: String, required: true, trim: true },
            email: { type: String, default: "" },
            address: { type: String, default: "" },
        },

        projectDetails: {
            projectType: { type: String, default: "" },
            service: { type: String, default: "" },
            propertyType: { type: String, default: "" },
            location: { type: String, default: "" },
            areaSqFt: { type: Number, default: 0, min: 0 },
            description: { type: String, default: "" },
        },

        items: {
            type: [quotationItemSchema],
            validate: {
                validator: (items) => items.length > 0,
                message: "At least one quotation item is required.",
            },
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

            value: {
                type: Number,
                default: 0,
                min: 0,
            },

            amount: {
                type: Number,
                default: 0,
                min: 0,
            },
        },

        taxableAmount: {
            type: Number,
            required: true,
            min: 0,
        },

        gst: {
            rate: {
                type: Number,
                default: 0,
                min: 0,
                max: 100,
            },

            amount: {
                type: Number,
                default: 0,
                min: 0,
            },
        },

        grandTotal: {
            type: Number,
            required: true,
            min: 0,
        },

        currency: {
            type: String,
            default: "INR",
        },

        validUntil: {
            type: Date,
            default: null,
        },

        termsAndConditions: {
            type: String,
            default: "",
            maxlength: 5000,
        },

        status: {
            type: String,
            enum: [
                "draft",
                "sent",
                "accepted",
                "rejected",
                "expired",
            ],
            default: "draft",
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
                    enum: ["submitted", "approved", "rejected", "resubmitted"],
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

        sentAt: {
            type: Date,
            default: null,
        },

        acceptedAt: {
            type: Date,
            default: null,
        },

        rejectedAt: {
            type: Date,
            default: null,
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

quotationSchema.index({ status: 1, createdAt: -1 });
quotationSchema.index({ lead: 1, createdAt: -1 });
quotationSchema.index({
    approvalStatus: 1,
    createdAt: -1,
});

const Quotation = mongoose.model("Quotation", quotationSchema);

export default Quotation;
