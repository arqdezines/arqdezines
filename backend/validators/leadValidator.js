
import { z } from "zod";

export const createLeadSchema = z.object({
    name: z.string().trim().min(2).max(100),

    phone: z.string().trim().min(7).max(20),

    email: z.union([
        z.string().trim().email(),
        z.literal(""),
    ]).optional(),

    service: z.string().trim().max(150).optional(),

    projectType: z.string().trim().max(100).optional(),

    propertyType: z.string().trim().max(100).optional(),

    location: z.string().trim().max(200).optional(),

    areaSqFt: z.coerce.number().positive().optional(),

    estimatedBudget: z.coerce.number().positive().optional(),

    requirements: z.string().trim().max(3000).optional(),

    preferredContact: z.enum([
        "phone",
        "whatsapp",
        "email",
    ]).optional(),
});

export const createManualLeadSchema = createLeadSchema.extend({
    source: z.enum([
        "phone",
        "whatsapp",
        "email",
        "walk-in",
        "referral",
        "instagram",
        "facebook",
        "google",
        "indiamart",
        "justdial",
        "other",
    ]).default("walk-in"),
});


export const updateLeadStatusSchema = z.object({
    status: z.enum([
        "new",
        "contacted",
        "qualified",
        "site-visit",
        "quotation-sent",
        "negotiation",
        "converted",
        "lost",
    ]),
});

export const addLeadNoteSchema = z.object({
    text: z.string().trim().min(1).max(2000),
});


export const createFollowUpSchema = z.object({
    scheduledAt: z.coerce.date(),

    purpose: z.string()
        .trim()
        .max(500)
        .optional()
        .default(""),
});

export const updateFollowUpSchema = z.object({
    status: z.enum([
        "pending",
        "completed",
        "cancelled",
    ]),
});

