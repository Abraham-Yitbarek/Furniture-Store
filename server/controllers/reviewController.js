
import pool from "../config/db.js";

import Product from "../models/Product.js";
import Review from "../models/Review.js";

// ============================================================
// HELPERS
// ============================================================

const getValidId = (value) => {
  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
};

const validateReview = (rating, comment) => {
  const parsedRating = Number(rating);

  if (
    !Number.isInteger(parsedRating) ||
    parsedRating < 1 ||
    parsedRating > 5
  ) {
    return {
      valid: false,
      message: "Rating must be a whole number between 1 and 5.",
    };
  }

  if (
    typeof comment !== "string" ||
    !comment.trim()
  ) {
    return {
      valid: false,
      message: "Please write a review comment.",
    };
  }

  if (comment.trim().length > 2000) {
    return {
      valid: false,
      message: "Review comments cannot exceed 2000 characters.",
    };
  }

  return {
    valid: true,
    rating: parsedRating,
    comment: comment.trim(),
  };
};

const rollbackTransaction = async (client) => {
  try {
    await client.query("ROLLBACK");
  } catch (error) {
    console.error("Review rollback error:", error);
  }
};

// ============================================================
// GET PRODUCT REVIEWS
// GET /api/reviews/product/:productId
// PUBLIC
// ============================================================

export const getProductReviews = async (req, res, next) => {
  try {
    const productId = getValidId(req.params.productId);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const reviews = await Review.findByProductId(productId);

    const totalReviews = reviews.length;

    const averageRating = totalReviews
      ? Number(
          (
            reviews.reduce(
              (total, review) =>
                total + Number(review.rating),
              0
            ) / totalReviews
          ).toFixed(1)
        )
      : 0;

    return res.status(200).json({
      success: true,
      count: totalReviews,
      averageRating,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET CUSTOMER'S DELIVERED PRODUCTS
// GET /api/reviews/eligible
// CUSTOMER
// ============================================================

export const getEligibleProducts = async (req, res, next) => {
  try {
    const products = await Review.findEligibleProductsByUser(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// CREATE REVIEW
// POST /api/reviews/product/:productId
// CUSTOMER
// ============================================================

export const createReview = async (req, res, next) => {
  let client;

  try {
    const productId = getValidId(req.params.productId);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const validation = validateReview(
      req.body.rating,
      req.body.comment
    );

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");

    const isEligible = await Review.hasDeliveredPurchase(
      productId,
      req.user.id,
      client
    );

    if (!isEligible) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message:
          "You can only review products from orders that have been delivered.",
      });
    }

    const existingReview = await Review.findByProductAndUser(
      productId,
      req.user.id,
      client
    );

    if (existingReview) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product.",
        review: existingReview,
      });
    }

    const customerName = [
      req.user.first_name,
      req.user.last_name,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    const review = await Review.create(
      {
        productId,
        userId: req.user.id,
        name: customerName || "Customer",
        rating: validation.rating,
        comment: validation.comment,
      },
      client
    );

    const productRating = await Review.updateProductRating(
      productId,
      client
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      review,
      productRating,
    });
  } catch (error) {
    if (client) {
      await rollbackTransaction(client);
    }

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product.",
      });
    }

    next(error);
  } finally {
    client?.release();
  }
};

// ============================================================
// UPDATE OWN REVIEW
// PUT /api/reviews/:id
// CUSTOMER
// ============================================================

export const updateOwnReview = async (req, res, next) => {
  let client;

  try {
    const reviewId = getValidId(req.params.id);

    if (!reviewId) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const validation = validateReview(
      req.body.rating,
      req.body.comment
    );

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const existingReview = await Review.findById(reviewId);

    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    // Customer can only edit their own review.
    if (
      Number(existingReview.user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own reviews.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");

    // Customer must still have a delivered purchase
    // of the product associated with this review.
    const isEligible = await Review.hasDeliveredPurchase(
      existingReview.product_id,
      req.user.id,
      client
    );

    if (!isEligible) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message:
          "You can only edit reviews for products you have received.",
      });
    }

    const review = await Review.update(
      reviewId,
      {
        rating: validation.rating,
        comment: validation.comment,
      },
      client
    );

    if (!review) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Review no longer exists.",
      });
    }

    const productRating = await Review.updateProductRating(
      existingReview.product_id,
      client
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Review updated successfully.",
      review,
      productRating,
    });
  } catch (error) {
    if (client) {
      await rollbackTransaction(client);
    }

    next(error);
  } finally {
    client?.release();
  }
};

// ============================================================
// DELETE OWN REVIEW
// DELETE /api/reviews/:id
// CUSTOMER
// ============================================================

export const deleteOwnReview = async (req, res, next) => {
  let client;

  try {
    const reviewId = getValidId(req.params.id);

    if (!reviewId) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const existingReview = await Review.findById(reviewId);

    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    if (
      Number(existingReview.user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own reviews.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");

    const deletedReview = await Review.delete(
      reviewId,
      client
    );

    if (!deletedReview) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Review no longer exists.",
      });
    }

    const productRating = await Review.updateProductRating(
      existingReview.product_id,
      client
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
      id: deletedReview.id,
      productRating,
    });
  } catch (error) {
    if (client) {
      await rollbackTransaction(client);
    }

    next(error);
  } finally {
    client?.release();
  }
};

// ============================================================
// ADMIN: GET ALL REVIEWS
// GET /api/reviews/admin
// ============================================================

export const getAllReviews = async (req, res, next) => {
  try {
    const reviews = await Review.findAll();

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// ADMIN: GET REVIEW BY ID
// GET /api/reviews/admin/:id
// ============================================================

export const getReviewById = async (req, res, next) => {
  try {
    const reviewId = getValidId(req.params.id);

    if (!reviewId) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    return res.status(200).json({
      success: true,
      review,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// ADMIN: DELETE ANY REVIEW
// DELETE /api/reviews/admin/:id
// ============================================================

export const deleteReview = async (req, res, next) => {
  let client;

  try {
    const reviewId = getValidId(req.params.id);

    if (!reviewId) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const existingReview = await Review.findById(reviewId);

    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");

    const deletedReview = await Review.delete(
      reviewId,
      client
    );

    if (!deletedReview) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Review no longer exists.",
      });
    }

    const productRating = await Review.updateProductRating(
      existingReview.product_id,
      client
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
      id: deletedReview.id,
      productRating,
    });
  } catch (error) {
    if (client) {
      await rollbackTransaction(client);
    }

    next(error);
  } finally {
    client?.release();
  }
};