
import { z } from "zod";

export const createQuotationSchema = z.object({
    leadId: z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        "Invalid lead ID."
    ),

    items: z.array(
        z.object({
            description: z.string()
                .trim()
                .min(1, "Item description is required.")
                .max(300),

            quantity: z.coerce.number()
                .positive("Quantity must be greater than zero."),

            unit: z.string()
                .trim()
                .max(50)
                .optional()
                .default("Nos"),

            rate: z.coerce.number()
                .min(0, "Rate cannot be negative."),
        })
    ).min(1, "At least one quotation item is required."),

    discount: z.object({
        type: z.enum(["percentage", "fixed"])
            .default("percentage"),

        value: z.coerce.number()
            .min(0, "Discount cannot be negative."),
    }).optional().default({
        type: "percentage",
        value: 0,
    }),

    gstRate: z.coerce.number()
        .min(0, "GST cannot be negative.")
        .max(100, "GST cannot exceed 100%.")
        .default(0),

    validUntil: z.coerce.date()
        .nullable()
        .optional()
        .default(null),

    termsAndConditions: z.string()
        .trim()
        .max(5000)
        .optional()
        .default(""),
});

export const updateQuotationStatusSchema = z.object({
    status: z.enum([
        "draft",
        "sent",
        "accepted",
        "rejected",
        "expired",
    ]),
});

export const updateQuotationSchema = z.object({
    items: z.array(
        z.object({
            description: z.string()
                .trim()
                .min(1)
                .max(300),

            quantity: z.coerce.number().positive(),

            unit: z.string()
                .trim()
                .max(50)
                .optional()
                .default("Nos"),

            rate: z.coerce.number().min(0),
        })
    ).min(1).optional(),

    discount: z.object({
        type: z.enum(["percentage", "fixed"]),
        value: z.coerce.number().min(0),
    }).optional(),

    gstRate: z.coerce.number()
        .min(0)
        .max(100)
        .optional(),

    validUntil: z.coerce.date()
        .nullable()
        .optional(),

    termsAndConditions: z.string()
        .trim()
        .max(5000)
        .optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required for update."
);
