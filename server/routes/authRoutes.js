
import express from "express";

import {
  registerUser,
  loginUser,
  adminLogin,
  getProfile,
  updateProfile,
  changePassword,
  logoutUser,
} from "../controllers/authController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/admin/login", adminLogin);

router
  .route("/profile")
  .get(protect, getProfile)
  .put(protect, updateProfile);

router.put("/change-password", protect, changePassword);

router.post("/logout", protect, logoutUser);

export default router;