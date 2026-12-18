
import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema(
    {
        filename: {
            type: String,
            required: true,
            trim: true,
        },

        originalName: {
            type: String,
            required: true,
            trim: true,
        },

        url: {
            type: String,
            required: true,
        },

        publicId: {
            type: String,
            required: true,
            unique: true,
        },

        resourceType: {
            type: String,
            enum: ["image", "video"],
            default: "image",
        },

        format: {
            type: String,
            default: "",
        },

        size: {
            type: Number,
            default: 0,
        },

        width: {
            type: Number,
            default: null,
        },

        height: {
            type: Number,
            default: null,
        },

        folder: {
            type: String,
            enum: [
                "Projects",
                "Services",
                "Deliverables",
                "Homepage",
                "About",
                "General",
            ],
            default: "General",
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
        },
    },
    {
        timestamps: true,
    }
);

mediaSchema.index({ folder: 1, createdAt: -1 });

const Media = mongoose.model("Media", mediaSchema);

export default Media;
