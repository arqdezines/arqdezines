
import express from "express";

import {
    uploadMedia,
    getAllMedia,
    deleteMedia,
} from "../controllers/mediaController.js";

import { protectAdmin } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// All media routes require admin authentication
router.use(protectAdmin);

// GET /api/media
router.get("/", getAllMedia);

// POST /api/media/upload
router.post("/upload", upload.array("files", 10), uploadMedia);

// DELETE /api/media/:id
router.delete("/:id", deleteMedia);

export default router;
