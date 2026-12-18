
import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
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
            enum: [
                "2D Designing",
                "Elevation Design",
                "Interior Design",
            ],
        },

        shortDescription: {
            type: String,
            trim: true,
            maxlength: 300,
            default: "",
        },

        description: {
            type: String,
            trim: true,
            maxlength: 5000,
            default: "",
        },

        // All prices are configurable from Admin CMS
        pricing: {
            nakshaRate: {
                type: Number,
                min: 0,
                default: null,
            },

            designRate: {
                type: Number,
                min: 0,
                default: null,
            },

            ratePerSqFt: {
                type: Number,
                min: 0,
                default: null,
            },

            layoutCharge: {
                type: Number,
                min: 0,
                default: null,
            },

            supervisionCharge: {
                type: Number,
                min: 0,
                default: null,
            },

            fuelExtra: {
                type: Boolean,
                default: false,
            },

            pricingStatus: {
                type: String,
                enum: ["confirmed", "to_be_confirmed"],
                default: "confirmed",
            },

            pricingNote: {
                type: String,
                trim: true,
                default: "",
            },
        },

        // Service deliverables
        deliverables: [
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
            default: "",
        },
        image: {
            type: String,
            trim: true,
        },
    },
],

        // Additional service offerings
        offerings: [
            {
                title: {
                    type: String,
                    trim: true,
                },
                description: {
                    type: String,
                    trim: true,
                },
                image: {
                    type: String,
                    default: "",
                },
            },
        ],

        // Service process
        process: [
            {
                title: {
                    type: String,
                    trim: true,
                },
                description: {
                    type: String,
                    trim: true,
                },
            },
        ],

        gallery: [
            {
                url: {
                    type: String,
                    trim: true,
                    required: true,
                },
                alt: {
                    type: String,
                    trim: true,
                    default: "",
                },
                publicId: {
                    type: String,
                    default: "",
                },
            },
        ],

        materials: [String],

        benefits: [String],

        faqs: [
            {
                question: {
                    type: String,
                    trim: true,
                },
                answer: {
                    type: String,
                    trim: true,
                },
            },
        ],

        coverImage: {
            type: String,
            trim: true,
            default: "",
        },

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

        metaTitle: {
            type: String,
            trim: true,
            maxlength: 70,
            default: "",
        },

        metaDescription: {
            type: String,
            trim: true,
            maxlength: 160,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

serviceSchema.index({ isPublished: 1, sortOrder: 1 });
serviceSchema.index({ category: 1 });

const Service = mongoose.model("Service", serviceSchema);

export default Service;
