
import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        category: {
            type: String,
            required: true,
            enum: ["Residential", "Commercial", "Hospitality"],
        },

        location: {
            type: String,
            trim: true,
            default: "",
        },

        year: {
            type: Number,
            min: 1900,
            max: 2100,
        },

        description: {
            type: String,
            maxlength: 5000,
            default: "",
        },

        designConcept: {
            type: String,
            maxlength: 3000,
            default: "",
        },

        coverImage: {
            type: String,
            default: "",
        },

        gallery: [{
            url: {
                type: String,
                required: true,
            },
            publicId: {
                type: String,
                default: "",
            },
            alt: {
                type: String,
                default: "",
            },
        }],

        materials: [{
            type: String,
            trim: true,
        }],

        featured: {
            type: Boolean,
            default: false,
        },

        isPublished: {
            type: Boolean,
            default: false,
        },

        publishedAt: {
            type: Date,
            default: null,
        },

        sortOrder: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

projectSchema.index({ isPublished: 1, sortOrder: 1 });
projectSchema.index({ category: 1 });

export default mongoose.model("Project", projectSchema);
