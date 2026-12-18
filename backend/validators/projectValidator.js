
import { z } from "zod";

const galleryItemSchema = z.object({
    url: z.string().url(),
    publicId: z.string().optional().default(""),
    alt: z.string().max(200).optional().default(""),
});

export const createProjectSchema = z.object({
    title: z.string().trim().min(2).max(150),
    category: z.enum(["Residential", "Commercial", "Hospitality"]),
    location: z.string().trim().max(200).optional().default(""),
    year: z.coerce.number().int().min(1900).max(2100).optional(),
    description: z.string().max(5000).optional().default(""),
    designConcept: z.string().max(3000).optional().default(""),
    coverImage: z.string().url().or(z.literal("")).optional().default(""),
    gallery: z.array(galleryItemSchema).optional().default([]),
    materials: z.array(z.string().trim().max(100)).optional().default([]),
    featured: z.boolean().optional().default(false),
    isPublished: z.boolean().optional().default(false),
    sortOrder: z.coerce.number().int().min(0).optional().default(0),
});

export const updateProjectSchema = createProjectSchema.partial();
