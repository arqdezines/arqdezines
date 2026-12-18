
import { z } from "zod";

const optionalUrl = z.union([
    z.string().url("Invalid URL"),
    z.literal(""),
]).optional();

const nullablePrice = z.preprocess(
    (value) => {
        if (value === "" || value === null || value === undefined) {
            return null;
        }

        return value;
    },
    z.coerce.number().min(0).nullable()
);

// Pricing
const pricingSchema = z.object({
    nakshaRate: nullablePrice.optional(),
    designRate: nullablePrice.optional(),
    ratePerSqFt: nullablePrice.optional(),

    layoutCharge: nullablePrice.optional(),
    supervisionCharge: nullablePrice.optional(),

    fuelExtra: z.boolean().optional(),

    pricingStatus: z.enum([
        "confirmed",
        "to_be_confirmed",
    ]).optional(),

    pricingNote: z.string().trim().optional(),
});

// Gallery
const galleryItemSchema = z.object({
    url: z.string().url("Invalid gallery image URL"),
    alt: z.string().trim().optional(),
    publicId: z.string().optional(),
});

// Deliverables
const deliverableSchema = z.object({
    title: z.string()
        .trim()
        .min(1, "Deliverable title is required"),

    description: z.string()
        .trim()
        .optional(),

    image: optionalUrl,
});

// Offerings
const offeringSchema = z.object({
    title: z.string().trim().optional(),
    description: z.string().trim().optional(),
    image: optionalUrl,
});

// Process
const processSchema = z.object({
    title: z.string().trim().optional(),
    description: z.string().trim().optional(),
});

// FAQs
const faqSchema = z.object({
    question: z.string().trim().optional(),
    answer: z.string().trim().optional(),
});

// Create Service
export const createServiceSchema = z.object({
    title: z.string()
        .trim()
        .min(2, "Service title must be at least 2 characters")
        .max(150),

    category: z.enum([
        "2D Designing",
        "Elevation Design",
        "Interior Design",
    ]),

    shortDescription: z.string()
        .trim()
        .max(300)
        .optional(),

    description: z.string()
        .trim()
        .max(5000)
        .optional(),

    pricing: pricingSchema.optional(),

    deliverables: z.array(deliverableSchema).optional(),

    offerings: z.array(offeringSchema).optional(),

    process: z.array(processSchema).optional(),

    gallery: z.array(galleryItemSchema).optional(),

    materials: z.array(z.string().trim()).optional(),

    benefits: z.array(z.string().trim()).optional(),

    faqs: z.array(faqSchema).optional(),

    coverImage: optionalUrl,

    featured: z.boolean().optional(),

    isPublished: z.boolean().optional(),

    sortOrder: z.coerce.number()
        .int()
        .min(0)
        .optional(),

    metaTitle: z.string()
        .trim()
        .max(70)
        .optional(),

    metaDescription: z.string()
        .trim()
        .max(160)
        .optional(),
});

// Update Service
export const updateServiceSchema = createServiceSchema.partial();
