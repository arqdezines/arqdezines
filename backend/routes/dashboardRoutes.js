import express from "express";

import {
    protectAdmin,
    authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
    getDashboardOverview,
} from "../controllers/dashboardController.js";

const router = express.Router();

router.use(protectAdmin);

router.get(
    "/overview",
    authorizeRoles("admin", "receptionist"),
    getDashboardOverview
);


export default router;