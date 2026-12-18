
import mongoose from "mongoose";

const companyProfileSchema = new mongoose.Schema(
    {
        businessName: {
            type: String,
            trim: true,
            default: "A R Q DEZINES.",
        },

        logoUrl: {
            type: String,
            trim: true,
            default: "",
        },

        address: {
            type: String,
            trim: true,
            default: "Bihar Sharif, Bihar",
        },

        gstin: {
            type: String,
            trim: true,
            default: "",
        },

        contactNumber: {
            type: String,
            trim: true,
            default: "9334788274",
        },

        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
        },

        website: {
            type: String,
            trim: true,
            default: "http://localhost:5173/",
        },

        bankDetails: {
            accountHolderName: {
                type: String,
                trim: true,
                default: "",
            },

            bankName: {
                type: String,
                trim: true,
                default: "",
            },

            accountNumber: {
                type: String,
                trim: true,
                default: "",
            },

            ifscCode: {
                type: String,
                trim: true,
                uppercase: true,
                default: "",
            },

            branch: {
                type: String,
                trim: true,
                default: "",
            },
        },
        paymentDetails: {
            upiId: {
                type: String,
                trim: true,
                default: "",
            },

            qrCodeUrl: {
                type: String,
                trim: true,
                default: "",
            },

            qrCodePublicId: {
                type: String,
                trim: true,
                default: "",
            },

            isEnabled: {
                type: Boolean,
                default: true,
            },
        },
    },
    {
        timestamps: true,
    }
);

const CompanyProfile = mongoose.model(
    "CompanyProfile",
    companyProfileSchema
);

export default CompanyProfile;
