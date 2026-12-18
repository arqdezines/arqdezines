
import mongoose from "mongoose";

const projectItemSchema = new mongoose.Schema(
    {
        description: {
            type: String,
            required: true,
            trim: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: 0.01,
        },
        unit: {
            type: String,
            default: "Nos",
            trim: true,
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

const clientProjectSchema = new mongoose.Schema(
    {
        projectNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        projectName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },

        quotation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Quotation",
            required: true,
            unique: true,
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
            scopeOfWork: { type: String, default: "" },
        },

        quotationDetails: {
            quotationNumber: { type: String, required: true },
            items: {
                type: [projectItemSchema],
                default: [],
            },
            subtotal: { type: Number, required: true, min: 0 },
            discount: {
                type: {
                    type: String,
                    enum: ["percentage", "fixed"],
                    default: "percentage",
                },
                value: { type: Number, default: 0, min: 0 },
                amount: { type: Number, default: 0, min: 0 },
            },
            taxableAmount: { type: Number, required: true, min: 0 },
            gst: {
                rate: { type: Number, default: 0, min: 0, max: 100 },
                amount: { type: Number, default: 0, min: 0 },
            },
            grandTotal: { type: Number, required: true, min: 0 },
            currency: { type: String, default: "INR" },
        },

        startDate: {
            type: Date,
            default: null,
        },

        expectedCompletionDate: {
            type: Date,
            default: null,
        },

        actualCompletionDate: {
            type: Date,
            default: null,
        },

        projectManager: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            default: null,
        },

        status: {
            type: String,
            enum: [
                "planning",
                "in-progress",
                "on-hold",
                "completed",
                "cancelled",
            ],
            default: "planning",
            index: true,
        },

        internalNotes: {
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

clientProjectSchema.index({ status: 1, createdAt: -1 });
clientProjectSchema.index({ "customerDetails.name": 1 });
clientProjectSchema.index({ expectedCompletionDate: 1 });

const ClientProject = mongoose.model(
    "ClientProject",
    clientProjectSchema
);

export default ClientProject;
