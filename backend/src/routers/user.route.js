import { Router } from "express";
import {
    registerUser
    ,loginUser,
    logoutUser,
    refreshAccessToken,
    getUserProfile,
    updateUserProfile,
    deleteUserProfile,
    changePassword
} from "../controllers/user.controller.js";
import VerifyJwt from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";

const router=Router();

// Public routes
router.route("/register").post(upload.single("avatar"), registerUser);
router.route("/login").post(loginUser);
router.route("/refresh-token").post(refreshAccessToken);

// Protected routes
router.route("/logout").post(VerifyJwt, logoutUser);
router.route("/profile").get(VerifyJwt, getUserProfile);
router.route("/profile").put(VerifyJwt, upload.single("avatar"), updateUserProfile);
router.route("/profile").delete(VerifyJwt, deleteUserProfile);
router.route("/change-password").post(VerifyJwt, changePassword);

export default router;