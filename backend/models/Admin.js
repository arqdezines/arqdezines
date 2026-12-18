
import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
            select: false,
        },

        role: {
            type: String,
            enum: ["admin", "receptionist"],
            default: "receptionist",
            required: true,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
        tokenVersion: {
            type: Number,
            default: 0,
        },

        lastLoginAt: {
            type: Date,
            default: null,
        },

        loginHistory: [
            {
                ipAddress: {
                    type: String,
                    default: "",
                },
                userAgent: {
                    type: String,
                    default: "",
                },
                loggedInAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Admin", adminSchema);
