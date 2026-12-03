
import pool from "../config/db.js";
import Review from "../models/Review.js";

// ============================================================
// ADMIN: GET ALL REVIEWS
// ============================================================
export const getAllReviews = async (req, res, next) => {
  try {
    const query = `
      SELECT
        r.id,
        r.product_id,
        r.user_id,
        r.name,
        r.rating,
        r.comment,
        r.created_at,
        r.updated_at,
        p.name AS product_name,
        u.email AS user_email
      FROM reviews r
      LEFT JOIN products p ON p.id = r.product_id
      LEFT JOIN users u ON u.id = r.user_id
      ORDER BY r.created_at DESC
    `;

    const { rows } = await pool.query(query);

    return res.status(200).json({
      success: true,
      count: rows.length,
      reviews: rows,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// ADMIN: GET REVIEW BY ID
// ============================================================
export const getReviewById = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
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
// ADMIN: DELETE REVIEW
// ============================================================
export const deleteReview = async (req, res, next) => {
  try {
    const deletedReview = await Review.delete(req.params.id);

    if (!deletedReview) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
      id: deletedReview.id,
    });
  } catch (error) {
    next(error);
  }
};