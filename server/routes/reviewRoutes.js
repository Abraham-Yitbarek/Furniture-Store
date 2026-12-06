import express from "express";

import {
  getProductReviews,
  getEligibleProducts,
  createReview,
  updateOwnReview,
  deleteOwnReview,
  getAllReviews,
  getReviewById,
  deleteReview,
} from "../controllers/reviewController.js";

import {
  protect,
  admin,
} from "../middleware/auth.js";

const router = express.Router();

// ============================================================
// PUBLIC ROUTES
// ============================================================

// Get all reviews for a product
router.get(
  "/product/:productId",
  getProductReviews
);

// ============================================================
// CUSTOMER ROUTES
// ============================================================

// Get products the logged-in customer can review
router.get(
  "/eligible",
  protect,
  getEligibleProducts
);

// Create a review for a delivered product
router.post(
  "/product/:productId",
  protect,
  createReview
);

// Update customer's own review
router.put(
  "/:id",
  protect,
  updateOwnReview
);

// Delete customer's own review
router.delete(
  "/:id",
  protect,
  deleteOwnReview
);

// ============================================================
// ADMIN ROUTES
// ============================================================

router.get(
  "/admin",
  protect,
  admin,
  getAllReviews
);

router.get(
  "/admin/:id",
  protect,
  admin,
  getReviewById
);

router.delete(
  "/admin/:id",
  protect,
  admin,
  deleteReview
);

export default router;