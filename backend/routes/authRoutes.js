
import express from "express";

import {
    loginAdmin,
    getCurrentAdmin,
    logoutAdmin,
    changeAdminPassword,
    logoutAllDevices,
    getLoginActivity,
    getActiveAdmins,
    createReceptionist,
    getReceptionists,
} from "../controllers/authController.js";
import {
    protectAdmin,
    authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", loginAdmin);
router.get("/me", protectAdmin, getCurrentAdmin);
router.post("/logout", protectAdmin, logoutAdmin);
router.patch("/change-password", protectAdmin, changeAdminPassword);

router.post("/logout-all", protectAdmin, logoutAllDevices);
router.get("/login-activity", protectAdmin, getLoginActivity);
router.get("/active-admins", protectAdmin, getActiveAdmins);
router.get(
    "/staff",
    protectAdmin,
    authorizeRoles("admin"),
    getReceptionists
);
router.post(
    "/create-receptionist",
    protectAdmin,
    authorizeRoles("admin"),
    createReceptionist
);
export default router;
