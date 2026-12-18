
import { z } from "zod";

// ==========================================
// INVOICE ITEM
// ==========================================

const invoiceItemSchema = z.object({
    description: z
        .string()
        .trim()
        .min(1, "Item description is required.")
        .max(300),

    quantity: z
        .number()
        .positive("Quantity must be greater than zero."),

    unit: z
        .string()
        .trim()
        .max(50)
        .optional()
        .default("Nos"),

    rate: z
        .number()
        .min(0, "Rate cannot be negative."),
});

// ==========================================
// DISCOUNT
// ==========================================

const discountSchema = z.object({
    type: z.enum(["percentage", "fixed"]).default("percentage"),

    value: z
        .number()
        .min(0, "Discount cannot be negative."),
});

// ==========================================
// CREATE INVOICE
// ==========================================

export const createInvoiceSchema = z.object({
    clientProjectId: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid client project ID."),

    invoiceType: z.enum([
        "advance",
        "progress",
        "final",
    ]),

    items: z
        .array(invoiceItemSchema)
        .min(1, "At least one invoice item is required."),

    issueDate: z
        .string()
        .datetime({ offset: true })
        .optional(),

    dueDate: z
        .string()
        .datetime({ offset: true })
        .nullable()
        .optional(),

    discount: discountSchema.optional(),

    gstRate: z
        .number()
        .min(0)
        .max(100)
        .optional()
        .default(0),

    notes: z
        .string()
        .trim()
        .max(5000)
        .optional()
        .default(""),

    termsAndConditions: z
        .string()
        .trim()
        .max(5000)
        .optional()
        .default(""),
}).refine(
    (data) => {
        if (!data.issueDate || !data.dueDate) {
            return true;
        }

        return new Date(data.dueDate) >= new Date(data.issueDate);
    },
    {
        message: "Due date cannot be before issue date.",
        path: ["dueDate"],
    }
);

// ==========================================
// UPDATE INVOICE
// ==========================================

export const updateInvoiceSchema = z.object({
    invoiceType: z.enum([
        "advance",
        "progress",
        "final",
    ]).optional(),

    items: z
        .array(invoiceItemSchema)
        .min(1, "At least one invoice item is required.")
        .optional(),

    issueDate: z
        .string()
        .datetime({ offset: true })
        .optional(),

    dueDate: z
        .string()
        .datetime({ offset: true })
        .nullable()
        .optional(),

    discount: discountSchema.optional(),

    gstRate: z
        .number()
        .min(0)
        .max(100)
        .optional(),

    notes: z
        .string()
        .trim()
        .max(5000)
        .optional(),

    termsAndConditions: z
        .string()
        .trim()
        .max(5000)
        .optional(),
})
.refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required for update."
)
.refine(
    (data) => {
        if (!data.issueDate || !data.dueDate) {
            return true;
        }

        return new Date(data.dueDate) >= new Date(data.issueDate);
    },
    {
        message: "Due date cannot be before issue date.",
        path: ["dueDate"],
    }
);
