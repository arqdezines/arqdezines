
import cloudinary from "../config/cloudinary.js";
import Media from "../models/Media.js";
import Project from "../models/Project.js";
import Service from "../models/Service.js";

const allowedFolders = [
    "Projects",
    "Services",
    "Deliverables",
    "Homepage",
    "About",
    "General",
];

// Upload images
export const uploadMedia = async (req, res, next) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please select at least one image.",
            });
        }

        const folder = allowedFolders.includes(req.body.folder)
            ? req.body.folder
            : "General";

        const uploadedMedia = [];

        for (const file of req.files) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: `interior-studio/${folder.toLowerCase()}`,
                        resource_type: "image",
                        unique_filename: true,
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );

                stream.end(file.buffer);
            });

            try {
                const media = await Media.create({
                    filename: result.public_id.split("/").pop(),
                    originalName: file.originalname,
                    url: result.secure_url,
                    publicId: result.public_id,
                    resourceType: "image",
                    format: result.format,
                    size: result.bytes,
                    width: result.width,
                    height: result.height,
                    folder,
                });

                uploadedMedia.push(media);
            } catch (databaseError) {
                // Remove Cloudinary file if database save fails
                await cloudinary.uploader.destroy(result.public_id, {
                    resource_type: "image",
                });

                throw databaseError;
            }
        }

        return res.status(201).json({
            success: true,
            message: "Media uploaded successfully.",
            count: uploadedMedia.length,
            data: uploadedMedia,
        });
    } catch (error) {
        next(error);
    }
};

// Get all media with search, folder filter and pagination
export const getAllMedia = async (req, res, next) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(
            100,
            Math.max(1, Number(req.query.limit) || 24)
        );

        const { folder, search } = req.query;

        const filter = {};

        if (allowedFolders.includes(folder)) {
            filter.folder = folder;
        }

        if (search?.trim()) {
            const escapedSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { filename: { $regex: escapedSearch, $options: "i" } },
                { originalName: { $regex: escapedSearch, $options: "i" } },
            ];
        }

        const [media, total] = await Promise.all([
            Media.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),

            Media.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            data: media,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

// Delete media
export const deleteMedia = async (req, res, next) => {
    try {
        const media = await Media.findById(req.params.id);

        if (!media) {
            return res.status(404).json({
                success: false,
                message: "Media not found.",
            });
        }

        // Check whether a project is using this image
        const projectUsage = await Project.exists({
            $or: [
                { coverImage: media.url },
                { "gallery.url": media.url },
                { "gallery.publicId": media.publicId },
            ],
        });

        // Check whether a service is using this image
        const serviceUsage = await Service.exists({
            $or: [
                { coverImage: media.url },
                { "gallery.url": media.url },
                { "gallery.publicId": media.publicId },
                { "deliverables.image": media.url },
                { "offerings.image": media.url },
            ],
        });

        if (projectUsage || serviceUsage) {
            return res.status(409).json({
                success: false,
                message: "This image is being used by a project or service. Remove its reference before deleting it.",
            });
        }

        await cloudinary.uploader.destroy(media.publicId, {
            resource_type: media.resourceType,
        });

        await Media.findByIdAndDelete(media._id);

        return res.status(200).json({
            success: true,
            message: "Media deleted successfully.",
        });
    } catch (error) {
        next(error);
    }
};
