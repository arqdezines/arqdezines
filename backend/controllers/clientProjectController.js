
import mongoose from "mongoose";

import ClientProject from "../models/ClientProject.js";
import Quotation from "../models/Quotation.js";
import Admin from "../models/Admin.js";

import {
    createClientProjectSchema,
    updateClientProjectSchema,
    updateClientProjectStatusSchema,
} from "../validators/clientProjectValidator.js";

// ==========================================
// PROJECT NUMBER GENERATION
// ==========================================

const generateProjectNumber = async () => {
    const date = new Date();

    const datePart = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("");

    for (let attempt = 0; attempt < 5; attempt++) {
        const randomPart = Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

        const projectNumber = `ARQ-PROJ-${datePart}-${randomPart}`;

        const exists = await ClientProject.exists({ projectNumber });

        if (!exists) {
            return projectNumber;
        }
    }

    throw new Error("Unable to generate project number.");
};

// ==========================================
// CREATE CLIENT PROJECT
// ==========================================

export const createClientProject = async (req, res) => {
    try {
        const validation = createClientProjectSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: validation.error.flatten(),
            });
        }

        const data = validation.data;

        const quotation = await Quotation.findById(data.quotationId);

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: "Quotation not found.",
            });
        }

        if (quotation.status !== "accepted") {
            return res.status(400).json({
                success: false,
                message: "Only accepted quotations can be converted into projects.",
            });
        }

        const existingProject = await ClientProject.findOne({
            quotation: quotation._id,
        });

        if (existingProject) {
            return res.status(409).json({
                success: false,
                message: "A project already exists for this quotation.",
                data: {
                    projectId: existingProject._id,
                    projectNumber: existingProject.projectNumber,
                },
            });
        }

        let projectManager = null;

        if (data.projectManagerId) {
            projectManager = await Admin.findOne({
                _id: data.projectManagerId,
                isActive: true,
            });

            if (!projectManager) {
                return res.status(404).json({
                    success: false,
                    message: "Active project manager not found.",
                });
            }
        }

        const projectNumber = await generateProjectNumber();

        const project = await ClientProject.create({
            projectNumber,

            projectName: data.projectName,

            quotation: quotation._id,
            lead: quotation.lead,

            customerDetails: {
                name: quotation.customerDetails.name,
                phone: quotation.customerDetails.phone,
                email: quotation.customerDetails.email || "",
                address: quotation.customerDetails.address || "",
            },

            projectDetails: {
                projectType: quotation.projectDetails.projectType || "",
                service: quotation.projectDetails.service || "",
                propertyType: quotation.projectDetails.propertyType || "",
                location: quotation.projectDetails.location || "",
                areaSqFt: quotation.projectDetails.areaSqFt || 0,
                description: quotation.projectDetails.description || "",
                scopeOfWork: data.scopeOfWork || "",
            },

            quotationDetails: {
                quotationNumber: quotation.quotationNumber,

                items: quotation.items.map((item) => ({
                    description: item.description,
                    quantity: item.quantity,
                    unit: item.unit,
                    rate: item.rate,
                    amount: item.amount,
                })),

                subtotal: quotation.subtotal,

                discount: {
                    type: quotation.discount.type,
                    value: quotation.discount.value,
                    amount: quotation.discount.amount,
                },

                taxableAmount: quotation.taxableAmount,

                gst: {
                    rate: quotation.gst.rate,
                    amount: quotation.gst.amount,
                },

                grandTotal: quotation.grandTotal,
                currency: quotation.currency,
            },

            startDate: data.startDate || null,
            expectedCompletionDate: data.expectedCompletionDate || null,

            projectManager: projectManager?._id || null,

            internalNotes: data.internalNotes || "",

            createdBy: req.admin._id,
        });

        return res.status(201).json({
            success: true,
            message: "Client project created successfully.",
            data: project,
        });

    } catch (error) {
        console.error("Create client project error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A project already exists for this quotation or project number.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to create client project.",
        });
    }
};

// ==========================================
// GET ALL CLIENT PROJECTS
// ==========================================

export const getAllClientProjects = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            search,
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

        const filter = {};

        const allowedStatuses = [
            "planning",
            "in-progress",
            "on-hold",
            "completed",
            "cancelled",
        ];

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid project status.",
                });
            }

            filter.status = status;
        }

        if (search?.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            filter.$or = [
                { projectNumber: searchRegex },
                { projectName: searchRegex },
                { "customerDetails.name": searchRegex },
                { "customerDetails.phone": searchRegex },
                { "quotationDetails.quotationNumber": searchRegex },
            ];
        }

        const skip = (currentPage - 1) * perPage;

        const [projects, total] = await Promise.all([
            ClientProject.find(filter)
                .populate("lead", "name phone email")
                .populate("quotation", "quotationNumber status")
                .populate("projectManager", "name email")
                .populate("createdBy", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(perPage)
                .lean(),

            ClientProject.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: projects.length,
            total,
            page: currentPage,
            totalPages: Math.ceil(total / perPage),
            data: projects,
        });

    } catch (error) {
        console.error("Get client projects error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch client projects.",
        });
    }
};

// ==========================================
// GET CLIENT PROJECT BY ID
// ==========================================

export const getClientProjectById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID.",
            });
        }

        const project = await ClientProject.findById(req.params.id)
            .populate("lead", "name phone email status")
            .populate("quotation", "quotationNumber status acceptedAt")
            .populate("projectManager", "name email")
            .populate("createdBy", "name");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Client project not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: project,
        });

    } catch (error) {
        console.error("Get client project error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch client project.",
        });
    }
};

// ==========================================
// UPDATE CLIENT PROJECT
// ==========================================


export const updateClientProject = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID.",
            });
        }

        const validation = updateClientProjectSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: validation.error.flatten(),
            });
        }

        const data = validation.data;

        const project = await ClientProject.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Client project not found.",
            });
        }

        // Validate updated timeline using existing dates
        const updatedStartDate =
            data.startDate !== undefined
                ? data.startDate
                : project.startDate;

        const updatedCompletionDate =
            data.expectedCompletionDate !== undefined
                ? data.expectedCompletionDate
                : project.expectedCompletionDate;

        if (
            updatedStartDate &&
            updatedCompletionDate &&
            new Date(updatedCompletionDate) < new Date(updatedStartDate)
        ) {
            return res.status(400).json({
                success: false,
                message: "Expected completion date cannot be before start date.",
            });
        }

        // Validate project manager if provided
        if (data.projectManagerId !== undefined) {
            if (data.projectManagerId === null) {
                project.projectManager = null;
            } else {
                const manager = await Admin.findOne({
                    _id: data.projectManagerId,
                    isActive: true,
                });

                if (!manager) {
                    return res.status(404).json({
                        success: false,
                        message: "Active project manager not found.",
                    });
                }

                project.projectManager = manager._id;
            }
        }

        if (data.projectName !== undefined) {
            project.projectName = data.projectName;
        }

        if (data.startDate !== undefined) {
            project.startDate = data.startDate;
        }

        if (data.expectedCompletionDate !== undefined) {
            project.expectedCompletionDate = data.expectedCompletionDate;
        }

        if (data.scopeOfWork !== undefined) {
            project.projectDetails.scopeOfWork = data.scopeOfWork;
        }

        if (data.internalNotes !== undefined) {
            project.internalNotes = data.internalNotes;
        }

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Client project updated successfully.",
            data: project,
        });

    } catch (error) {
        console.error("Update client project error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update client project.",
        });
    }
};


// ==========================================
// UPDATE CLIENT PROJECT STATUS
// ==========================================


export const updateClientProjectStatus = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID.",
            });
        }

        const validation = updateClientProjectStatusSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid project status.",
                errors: validation.error.flatten(),
            });
        }

        const project = await ClientProject.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Client project not found.",
            });
        }

        const { status } = validation.data;

        // Update completion date based on status
        if (status === "completed") {
            if (project.status !== "completed") {
                project.actualCompletionDate = new Date();
            }
        } else {
            project.actualCompletionDate = null;
        }

        project.status = status;

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Client project status updated successfully.",
            data: project,
        });

    } catch (error) {
        console.error("Update client project status error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update project status.",
        });
    }
};

