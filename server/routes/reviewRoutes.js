
import express from "express";

import {
  getAllReviews,
  getReviewById,
  deleteReview,
} from "../controllers/reviewController.js";

import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

router.use(protect, admin);

router.get("/", getAllReviews);
router.get("/:id", getReviewById);
router.delete("/:id", deleteReview);

export default router;