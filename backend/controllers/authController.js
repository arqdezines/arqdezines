
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import {
        loginSchema,
        changePasswordSchema,
        createReceptionistSchema,
    } from "../validators/authValidator.js";
import generateToken from "../utils/generateToken.js";

const getCookieOptions = () => {
    const isProduction =
        process.env.NODE_ENV === "production";

    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/",
    };
};


export const loginAdmin = async (req, res, next) => {
    try {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password format",
            });
        }

        const { email, password } = validation.data;

        const admin = await Admin.findOne({
            email,
            isActive: true,
        }).select("+password");

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        // Record login activity
        const tokenVersion = admin.tokenVersion ?? 0;

        await Admin.updateOne(
            { _id: admin._id },
            {
                $set: {
                    lastLoginAt: new Date(),
                },
                $push: {
                    loginHistory: {
                        $each: [
                            {
                                ipAddress: req.ip || "",
                                userAgent: req.get("user-agent") || "",
                                loggedInAt: new Date(),
                            },
                        ],
                        $slice: -10,
                    },
                },
            }
        );

        // Generate JWT with token version
        const token = generateToken(admin._id, tokenVersion);

        res.cookie("adminToken", token, {
            ...getCookieOptions(),
            maxAge: 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getCurrentAdmin = async (req, res) => {
    return res.status(200).json({
        success: true,
        data: {
            id: req.admin._id,
            name: req.admin.name,
            email: req.admin.email,
            role: req.admin.role,
        },
    });
};

export const logoutAdmin = async (req, res) => {
    res.clearCookie("adminToken", getCookieOptions());

    return res.status(200).json({
        success: true,
        message: "Logout successful",
    });
};


export const changeAdminPassword = async (req, res, next) => {
    try {
        const validation = changePasswordSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: validation.error.issues[0].message,
            });
        }

        const { currentPassword, newPassword } = validation.data;

        const admin = await Admin.findById(req.admin._id)
            .select("+password");

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin account not found.",
            });
        }

        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            admin.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect.",
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        await Admin.updateOne(
            { _id: admin._id },
            {
                $set: { password: hashedPassword },
                $inc: { tokenVersion: 1 },
            }
        );

        res.clearCookie("adminToken", getCookieOptions());

        return res.status(200).json({
            success: true,
            message: "Password changed successfully. Please login again.",
        });
    } catch (error) {
        next(error);
    }
};

export const logoutAllDevices = async (req, res, next) => {
    try {
        await Admin.updateOne(
            { _id: req.admin._id },
            {
                $inc: { tokenVersion: 1 },
            }
        );

        res.clearCookie("adminToken", getCookieOptions());

        return res.status(200).json({
            success: true,
            message: "All sessions have been logged out successfully.",
        });
    } catch (error) {
        next(error);
    }
};

export const getLoginActivity = async (req, res, next) => {
    try {
        const admin = await Admin.findById(req.admin._id)
            .select("lastLoginAt loginHistory");

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin account not found.",
            });
        }

        const activities = [...(admin.loginHistory || [])]
            .sort(
                (a, b) =>
                    new Date(b.loggedInAt) - new Date(a.loggedInAt)
            );

        return res.status(200).json({
            success: true,
            data: {
                lastLoginAt: admin.lastLoginAt,
                totalRecords: activities.length,
                activities,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getActiveAdmins = async (req, res, next) => {
    try {
        const admins = await Admin.find({
            isActive: true,
        })
            .select("name email role")
            .sort({ name: 1 });

        return res.status(200).json({
            success: true,
            data: admins,
        });

    } catch (error) {
        next(error);
    }
};
export const createReceptionist = async (req, res, next) => {
    try {
        const validation = createReceptionistSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: validation.error.issues[0].message,
            });
        }

        const { name, email, password } = validation.data;

        const existingUser = await Admin.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists.",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const receptionist = await Admin.create({
            name,
            email,
            password: hashedPassword,
            role: "receptionist",
            isActive: true,
        });

        return res.status(201).json({
            success: true,
            message: "Receptionist account created successfully.",
            data: {
                id: receptionist._id,
                name: receptionist.name,
                email: receptionist.email,
                role: receptionist.role,
            },
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists.",
            });
        }

        next(error);
    }
};
export const getReceptionists = async (req, res, next) => {
    try {
        const receptionists = await Admin.find({
            role: "receptionist",
        })
            .select("_id name email role isActive createdAt")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: receptionists.length,
            data: receptionists,
        });
    } catch (error) {
        next(error);
    }
};
