
import mongoose from "mongoose";

import Service from "../models/Service.js";

import {
    createServiceSchema,
    updateServiceSchema,
} from "../validators/serviceValidator.js";

import createSlug from "../utils/createSlug.js";

// Generate unique slug
const generateUniqueSlug = async (title, excludeId = null) => {
    const baseSlug = createSlug(title);
    let slug = baseSlug;
    let counter = 1;

    while (true) {
        const query = { slug };

        if (excludeId) {
            query._id = { $ne: excludeId };
        }

        const existing = await Service.findOne(query);

        if (!existing) return slug;

        slug = `${baseSlug}-${counter}`;
        counter++;
    }
};

// GET: Public services
export const getPublishedServices = async (req, res, next) => {
    try {
        const services = await Service.find({
            isPublished: true,
        })
            .select("-pricing")
            .sort({ sortOrder: 1, createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: services.length,
            data: services,
        });
    } catch (error) {
        next(error);
    }
};

// GET: Public service details
export const getPublishedServiceBySlug = async (req, res, next) => {
    try {
        const service = await Service.findOne({
            slug: req.params.slug,
            isPublished: true,
        })
        .select("-pricing")
        .lean();

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: service,
        });
    } catch (error) {
        next(error);
    }
};

// GET: All services for admin
export const getAllAdminServices = async (req, res, next) => {
    try {
        const services = await Service.find()
            .sort({ sortOrder: 1, createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: services.length,
            data: services,
        });
    } catch (error) {
        next(error);
    }
};

// POST: Create service
export const createService = async (req, res, next) => {
    try {
        const validation = createServiceSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.issues,
            });
        }

        const payload = validation.data;

        const slug = await generateUniqueSlug(payload.title);

        const service = await Service.create({
            ...payload,
            slug,
            publishedAt: payload.isPublished
                ? new Date()
                : null,
        });

        return res.status(201).json({
            success: true,
            message: "Service created successfully",
            data: service,
        });
    } catch (error) {
        next(error);
    }
};

// PATCH: Update service
export const updateService = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const validation = updateServiceSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.issues,
            });
        }

        const payload = validation.data;

        if (Object.keys(payload).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No update data provided",
            });
        }

        const service = await Service.findById(id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        if (payload.title && payload.title !== service.title) {
            payload.slug = await generateUniqueSlug(
                payload.title,
                service._id
            );
        }

        if (payload.isPublished === true && !service.isPublished) {
            payload.publishedAt = new Date();
        }

        if (payload.isPublished === false && service.isPublished) {
            payload.publishedAt = null;
        }

        // Merge nested pricing instead of replacing entire object
        if (payload.pricing) {
            payload.pricing = {
    ...(service.pricing || {}),
    ...payload.pricing,
};
        }

        Object.assign(service, payload);

        await service.save();

        return res.status(200).json({
            success: true,
            message: "Service updated successfully",
            data: service,
        });
    } catch (error) {
        next(error);
    }
};

// PATCH: Toggle publish status
export const toggleServicePublish = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const service = await Service.findById(id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        service.isPublished = !service.isPublished;

        service.publishedAt = service.isPublished
            ? new Date()
            : null;

        await service.save();

        return res.status(200).json({
            success: true,
            message: service.isPublished
                ? "Service published successfully"
                : "Service unpublished successfully",
            data: service,
        });
    } catch (error) {
        next(error);
    }
};

// DELETE: Service
export const deleteService = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const service = await Service.findByIdAndDelete(id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Service deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};
