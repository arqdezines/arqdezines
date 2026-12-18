
import mongoose from "mongoose";
import Project from "../models/Project.js";
import createSlug from "../utils/createSlug.js";

import {
    createProjectSchema,
    updateProjectSchema,
} from "../validators/projectValidator.js";

// Generate a unique slug
const generateUniqueSlug = async (title, excludeId = null) => {
    const baseSlug = createSlug(title) || "project";
    let slug = baseSlug;
    let counter = 1;

    while (true) {
        const query = { slug };

        if (excludeId) {
            query._id = { $ne: excludeId };
        }

        const existingProject = await Project.findOne(query);

        if (!existingProject) {
            return slug;
        }

        counter += 1;
        slug = `${baseSlug}-${counter}`;
    }
};

// PUBLIC: Get published projects
export const getPublishedProjects = async (req, res, next) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));

        const filter = { isPublished: true };

        if (["Residential", "Commercial", "Hospitality"].includes(req.query.category)) {
            filter.category = req.query.category;
        }

        if (req.query.featured === "true") {
            filter.featured = true;
        }

        const [projects, total] = await Promise.all([
            Project.find(filter)
                .select("-__v")
                .sort({ sortOrder: 1, publishedAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Project.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: projects.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            data: projects,
        });
    } catch (error) {
        next(error);
    }
};

// PUBLIC: Get one published project by slug
export const getPublishedProjectBySlug = async (req, res, next) => {
    try {
        const project = await Project.findOne({
            slug: req.params.slug,
            isPublished: true,
        }).select("-__v");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: project,
        });
    } catch (error) {
        next(error);
    }
};

// ADMIN: Get all projects, including drafts
export const getAllAdminProjects = async (req, res, next) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

        const [projects, total] = await Promise.all([
            Project.find()
                .select("-__v")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Project.countDocuments(),
        ]);

        return res.status(200).json({
            success: true,
            count: projects.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            data: projects,
        });
    } catch (error) {
        next(error);
    }
};

// ADMIN: Create project
export const createProject = async (req, res, next) => {
    try {
        const validation = createProjectSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid project data",
                errors: validation.error.issues,
            });
        }

        const data = validation.data;
        const slug = await generateUniqueSlug(data.title);

        const project = await Project.create({
            ...data,
            slug,
            publishedAt: data.isPublished ? new Date() : null,
        });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project,
        });
    } catch (error) {
        next(error);
    }
};

// ADMIN: Update project
export const updateProject = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID",
            });
        }

        const validation = updateProjectSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid project data",
                errors: validation.error.issues,
            });
        }

        const data = validation.data;

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        if (data.title) {
            data.slug = await generateUniqueSlug(data.title, project._id);
        }

        if (data.isPublished === true && !project.isPublished) {
            data.publishedAt = new Date();
        }

        if (data.isPublished === false) {
            data.publishedAt = null;
        }

        Object.assign(project, data);

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project,
        });
    } catch (error) {
        next(error);
    }
};

// ADMIN: Publish or unpublish project
export const toggleProjectPublish = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID",
            });
        }

        const { isPublished } = req.body;

        if (typeof isPublished !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isPublished must be true or false",
            });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        project.isPublished = isPublished;
        project.publishedAt = isPublished ? new Date() : null;

        await project.save();

        return res.status(200).json({
            success: true,
            message: isPublished
                ? "Project published successfully"
                : "Project unpublished successfully",
            data: project,
        });
    } catch (error) {
        next(error);
    }
};

// ADMIN: Delete project
export const deleteProject = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID",
            });
        }

        const project = await Project.findByIdAndDelete(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};
