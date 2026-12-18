import CompanyProfile from "../models/CompanyProfile.js";
import cloudinary from "../config/cloudinary.js";

// Get company profile
export const getCompanyProfile = async (req, res) => {
    try {
        let profile = await CompanyProfile.findOne();

        if (!profile) {
            profile = await CompanyProfile.create({});
        }

        return res.status(200).json({
            success: true,
            data: profile,
        });
    } catch (error) {
        console.error("Get company profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch company profile.",
        });
    }
};

// Update company profile
export const updateCompanyProfile = async (req, res) => {
    try {
        const allowedFields = [
            "businessName",
            "logoUrl",
            "address",
            "gstin",
            "contactNumber",
            "email",
            "website",
            "bankDetails",
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        // Update only permitted payment fields
        if (req.body.paymentDetails !== undefined) {
            const paymentDetails = req.body.paymentDetails;

            if (
                !paymentDetails ||
                typeof paymentDetails !== "object" ||
                Array.isArray(paymentDetails)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment details.",
                });
            }

            if (paymentDetails.upiId !== undefined) {
                updateData["paymentDetails.upiId"] =
                    paymentDetails.upiId;
            }

            if (paymentDetails.isEnabled !== undefined) {
                if (typeof paymentDetails.isEnabled !== "boolean") {
                    return res.status(400).json({
                        success: false,
                        message: "isEnabled must be a boolean.",
                    });
                }

                updateData["paymentDetails.isEnabled"] =
                    paymentDetails.isEnabled;
            }
        }

        const profile = await CompanyProfile.findOneAndUpdate(
            {},
            { $set: updateData },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true,
            }
        );

        return res.status(200).json({
            success: true,
            message: "Company profile updated successfully.",
            data: profile,
        });
    } catch (error) {
        console.error("Update company profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update company profile.",
        });
    }
};

// Upload or replace payment QR code
export const uploadPaymentQrCode = async (req, res) => {
    let uploadedPublicId = "";

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a QR code image.",
            });
        }

        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "interior-studio/payment",
                    resource_type: "image",
                    unique_filename: true,
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );

            stream.end(req.file.buffer);
        });

        uploadedPublicId = result.public_id;

        let profile = await CompanyProfile.findOne();

        if (!profile) {
            profile = await CompanyProfile.create({});
        }

        const oldPublicId = profile.paymentDetails?.qrCodePublicId;

        profile.paymentDetails.qrCodeUrl = result.secure_url;
        profile.paymentDetails.qrCodePublicId = result.public_id;

        await profile.save();

        // Delete previous QR only after the new QR is saved
        if (oldPublicId && oldPublicId !== result.public_id) {
            try {
                await cloudinary.uploader.destroy(oldPublicId, {
                    resource_type: "image",
                });
            } catch (deleteError) {
                console.error("Old QR deletion error:", deleteError);
            }
        }

        return res.status(200).json({
            success: true,
            message: "Payment QR code uploaded successfully.",
            data: profile,
        });
    } catch (error) {
        console.error("Payment QR upload error:", error);

        // Clean up newly uploaded image if database save failed
        if (uploadedPublicId) {
            try {
                await cloudinary.uploader.destroy(uploadedPublicId, {
                    resource_type: "image",
                });
            } catch (cleanupError) {
                console.error("QR cleanup error:", cleanupError);
            }
        }

        return res.status(500).json({
            success: false,
            message: "Failed to upload payment QR code.",
        });
    }
};

// Remove payment QR code
export const removePaymentQrCode = async (req, res) => {
    try {
        const profile = await CompanyProfile.findOne();

        if (!profile || !profile.paymentDetails?.qrCodePublicId) {
            return res.status(404).json({
                success: false,
                message: "No payment QR code found.",
            });
        }

        const oldPublicId = profile.paymentDetails.qrCodePublicId;

        // Remove database reference first
        profile.paymentDetails.qrCodeUrl = "";
        profile.paymentDetails.qrCodePublicId = "";

        await profile.save();

        try {
            await cloudinary.uploader.destroy(oldPublicId, {
                resource_type: "image",
            });
        } catch (deleteError) {
            console.error("QR deletion from Cloudinary failed:", deleteError);
        }

        return res.status(200).json({
            success: true,
            message: "Payment QR code removed successfully.",
            data: profile,
        });
    } catch (error) {
        console.error("Remove payment QR error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to remove payment QR code.",
        });
    }
};