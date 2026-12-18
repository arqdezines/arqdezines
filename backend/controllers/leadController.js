
import mongoose from "mongoose";

import Lead from "../models/Lead.js";

import {
    createLeadSchema,
    createManualLeadSchema,
    updateLeadStatusSchema,
    addLeadNoteSchema,
    createFollowUpSchema,
    updateFollowUpSchema,
} from "../validators/leadValidator.js";

// ========================================
// PUBLIC: CREATE WEBSITE ENQUIRY
// ========================================

export const createWebsiteLead = async (req, res, next) => {
    try {
        const validation = createLeadSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry information",
                errors: validation.error.flatten(),
            });
        }

        const lead = await Lead.create({
            ...validation.data,
            source: "website",
            status: "new",
        });

        return res.status(201).json({
            success: true,
            message: "Your enquiry has been submitted successfully",
            data: {
                id: lead._id,
                name: lead.name,
                status: lead.status,
            },
        });
    } catch (error) {
        next(error);
    }
};

// ADMIN: CREATE MANUAL LEAD
export const createManualLead = async (req, res, next) => {
    try {
        const validation = createManualLeadSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid lead information.",
                errors: validation.error.flatten(),
            });
        }

        const lead = await Lead.create({
            ...validation.data,
            status: "new",
        });

        return res.status(201).json({
            success: true,
            message: "Lead created successfully.",
            data: lead,
        });
    } catch (error) {
        next(error);
    }
};


// ========================================
// ADMIN: GET ALL LEADS
// ========================================


export const getAllLeads = async (req, res, next) => {
    try {
        const {
            status,
            source,
            search,
            page = 1,
            limit = 20,
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const perPage = Math.min(100, Math.max(1, Number(limit) || 20));

        const filter = {};

        if (status) {
            filter.status = status;
        }

        if (source) {
            filter.source = source;
        }

        if (search && search.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            filter.$or = [
                { name: searchRegex },
                { phone: searchRegex },
                { email: searchRegex },
                { service: searchRegex },
            ];
        }

        const [leads, total] = await Promise.all([
            Lead.find(filter)
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * perPage)
                .limit(perPage)
                .select("-__v"),

            Lead.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: leads.length,
            total,
            page: currentPage,
            totalPages: Math.ceil(total / perPage),
            data: leads,
        });

    } catch (error) {
        next(error);
    }
};


// ========================================
// ADMIN: GET SINGLE LEAD
// ========================================

export const getLeadById = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry ID",
            });
        }

       const lead = await Lead.findById(req.params.id)
          .select("-__v");

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: lead,
        });
    } catch (error) {
        next(error);
    }
};

// ========================================
// ADMIN: UPDATE LEAD STATUS
// ========================================

export const updateLeadStatus = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry ID",
            });
        }

        const validation = updateLeadStatusSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid lead status",
                errors: validation.error.flatten(),
            });
        }

        const lead = await Lead.findByIdAndUpdate(
            req.params.id,
            { status: validation.data.status },
            { new: true, runValidators: true }
        ).select("-__v");

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Enquiry status updated successfully",
            data: lead,
        });
    } catch (error) {
        next(error);
    }
};

// ========================================
// ADMIN: ADD NOTE
// ========================================

export const addLeadNote = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry ID",
            });
        }

        const validation = addLeadNoteSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid note",
                errors: validation.error.flatten(),
            });
        }

        const lead = await Lead.findByIdAndUpdate(
            req.params.id,
            {
                $push: {
                    notes: {
                        text: validation.data.text,
                        createdAt: new Date(),
                    },
                },
            },
            { new: true, runValidators: true }
        ).select("-__v");

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Note added successfully",
            data: lead,
        });
    } catch (error) {
        next(error);
    }
};

// ========================================
// ADMIN: DELETE LEAD
// ========================================

export const deleteLead = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry ID",
            });
        }

        const lead = await Lead.findByIdAndDelete(req.params.id);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Enquiry deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};


/* ========================================
   ADMIN: SCHEDULE FOLLOW-UP
======================================== */

export const createLeadFollowUp = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry ID",
            });
        }

        const validation = createFollowUpSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid follow-up information",
                errors: validation.error.flatten(),
            });
        }

        const lead = await Lead.findById(id);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found",
            });
        }

        lead.followUps.push({
            scheduledAt: validation.data.scheduledAt,
            purpose: validation.data.purpose,
            status: "pending",
        });

        // Maintain the earliest pending follow-up date.
        const pendingFollowUps = lead.followUps
            .filter((item) => item.status === "pending")
            .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));

        lead.followUpDate = pendingFollowUps[0]?.scheduledAt || null;

        await lead.save();

        return res.status(201).json({
            success: true,
            message: "Follow-up scheduled successfully",
            data: lead,
        });
    } catch (error) {
        next(error);
    }
};


/* ========================================
   ADMIN: UPDATE FOLLOW-UP STATUS
======================================== */

export const updateLeadFollowUp = async (req, res, next) => {
    try {
        const { id, followUpId } = req.params;

        if (
            !mongoose.isValidObjectId(id) ||
            !mongoose.isValidObjectId(followUpId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry or follow-up ID",
            });
        }

        const validation = updateFollowUpSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid follow-up status",
                errors: validation.error.flatten(),
            });
        }

        const lead = await Lead.findById(id);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found",
            });
        }

        const followUp = lead.followUps.id(followUpId);

        if (!followUp) {
            return res.status(404).json({
                success: false,
                message: "Follow-up not found",
            });
        }

        followUp.status = validation.data.status;

        followUp.completedAt =
            validation.data.status === "completed"
                ? new Date()
                : null;

        const pendingFollowUps = lead.followUps
            .filter((item) => item.status === "pending")
            .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));

        lead.followUpDate = pendingFollowUps[0]?.scheduledAt || null;

        await lead.save();

        return res.status(200).json({
            success: true,
            message: "Follow-up updated successfully",
            data: lead,
        });
    } catch (error) {
        next(error);
    }
};


/* ========================================
   ADMIN: GET UPCOMING / OVERDUE FOLLOW-UPS
======================================== */

export const getLeadFollowUps = async (req, res, next) => {
    try {
        const { type = "upcoming" } = req.query;

        if (!["upcoming", "overdue"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid follow-up type",
            });
        }

        const now = new Date();

        const dateCondition =
            type === "overdue"
                ? { $lt: now }
                : { $gte: now };

        const leads = await Lead.find({
            followUps: {
                $elemMatch: {
                    status: "pending",
                    scheduledAt: dateCondition,
                },
            },
        })
            .select("name phone email service followUps")
            .sort({ followUpDate: 1 });

        const data = leads.flatMap((lead) =>
            lead.followUps
                .filter(
                    (item) =>
                        item.status === "pending" &&
                        (
                            type === "overdue"
                                ? new Date(item.scheduledAt) < now
                                : new Date(item.scheduledAt) >= now
                        )
                )
                .map((item) => ({
                    followUpId: item._id,
                    leadId: lead._id,
                    customerName: lead.name,
                    phone: lead.phone,
                    email: lead.email,
                    service: lead.service,
                    scheduledAt: item.scheduledAt,
                    purpose: item.purpose,
                    status: item.status,
                }))
        );

        data.sort(
            (a, b) =>
                new Date(a.scheduledAt) - new Date(b.scheduledAt)
        );

        return res.status(200).json({
            success: true,
            type,
            count: data.length,
            data,
        });
    } catch (error) {
        next(error);
    }
};

