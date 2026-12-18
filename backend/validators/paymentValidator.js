
import { z } from "zod";

const objectIdSchema = z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid invoice ID.");

export const createPaymentSchema = z.object({
    invoiceId: objectIdSchema,

    amount: z
        .number()
        .positive("Payment amount must be greater than zero."),

    paymentDate: z
        .string()
        .datetime({ offset: true })
        .optional(),

    paymentMode: z.enum([
        "cash",
        "upi",
        "bank-transfer",
        "cheque",
        "other",
    ]),

    transactionReference: z
        .string()
        .trim()
        .max(200)
        .optional()
        .default(""),

    notes: z
        .string()
        .trim()
        .max(2000)
        .optional()
        .default(""),
});

export const getPaymentsQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    invoiceId: objectIdSchema.optional(),
    paymentMode: z.enum([
        "cash",
        "upi",
        "bank-transfer",
        "cheque",
        "other",
    ]).optional(),
});
