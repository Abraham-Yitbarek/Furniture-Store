import express from "express";

import {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  changePassword,
  logoutUser,
} from "../controllers/authController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes
router
  .route("/profile")
  .get(protect, getProfile)
  .put(protect, updateProfile);

// Change password
router.put(
  "/change-password",
  protect,
  changePassword
);

// Logout
router.post(
  "/logout",
  protect,
  logoutUser
);

export default router;