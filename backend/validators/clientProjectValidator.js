
import { z } from "zod";

// ==========================================
// CREATE CLIENT PROJECT
// ==========================================

export const createClientProjectSchema = z
    .object({
        quotationId: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid quotation ID."),

        projectName: z
            .string()
            .trim()
            .min(2, "Project name must be at least 2 characters.")
            .max(200, "Project name cannot exceed 200 characters."),

        startDate: z
            .string()
            .datetime({ offset: true })
            .nullable()
            .optional(),

        expectedCompletionDate: z
            .string()
            .datetime({ offset: true })
            .nullable()
            .optional(),

        projectManagerId: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid project manager ID.")
            .nullable()
            .optional(),

        scopeOfWork: z
            .string()
            .trim()
            .max(5000)
            .optional()
            .default(""),

        internalNotes: z
            .string()
            .trim()
            .max(5000)
            .optional()
            .default(""),
    })
    .refine(
        (data) => {
            if (!data.startDate || !data.expectedCompletionDate) {
                return true;
            }

            return (
                new Date(data.expectedCompletionDate) >=
                new Date(data.startDate)
            );
        },
        {
            message: "Expected completion date cannot be before start date.",
            path: ["expectedCompletionDate"],
        }
    );

// ==========================================
// UPDATE CLIENT PROJECT
// ==========================================

export const updateClientProjectSchema = z
    .object({
        projectName: z.string().trim().min(2).max(200).optional(),

        startDate: z
            .string()
            .datetime({ offset: true })
            .nullable()
            .optional(),

        expectedCompletionDate: z
            .string()
            .datetime({ offset: true })
            .nullable()
            .optional(),

        projectManagerId: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid project manager ID.")
            .nullable()
            .optional(),

        scopeOfWork: z.string().trim().max(5000).optional(),

        internalNotes: z.string().trim().max(5000).optional(),
    })
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field is required for update."
    );

// ==========================================
// UPDATE PROJECT STATUS
// ==========================================

export const updateClientProjectStatusSchema = z.object({
    status: z.enum([
        "planning",
        "in-progress",
        "on-hold",
        "completed",
        "cancelled",
    ]),
});
