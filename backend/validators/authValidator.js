
import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().trim().email().max(150),
    password: z.string().min(1).max(128),
});

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1).max(128),

    newPassword: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(128)
        .regex(/[A-Z]/, "Password must contain an uppercase letter")
        .regex(/[a-z]/, "Password must contain a lowercase letter")
        .regex(/[0-9]/, "Password must contain a number")
        .regex(/[^A-Za-z0-9]/, "Password must contain a special character"),
}).refine(
    (data) => data.currentPassword !== data.newPassword,
    {
        message: "New password must be different from current password",
        path: ["newPassword"],
    }
);
export const createReceptionistSchema = z.object({
    name: z.string().trim().min(2).max(100),

    email: z.string().trim().email().max(150),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(128)
        .regex(/[A-Z]/, "Password must contain an uppercase letter")
        .regex(/[a-z]/, "Password must contain a lowercase letter")
        .regex(/[0-9]/, "Password must contain a number")
        .regex(/[^A-Za-z0-9]/, "Password must contain a special character"),
});
