
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const reviewApi = axios.create({
  baseURL: `${API_URL}/reviews`,
  headers: {
    "Content-Type": "application/json",
  },
});

// ============================================================
// ATTACH AUTHENTICATION TOKEN
// ============================================================

reviewApi.interceptors.request.use(
  (config) => {
    const stored = localStorage.getItem("fernwood_user");

    if (stored) {
      try {
        const parsed = JSON.parse(stored);

        const token =
          parsed.token ||
          parsed.accessToken ||
          parsed.access_token ||
          parsed.user?.token ||
          parsed.user?.accessToken;

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        console.error("Unable to read authentication token:", error);
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ============================================================
// GET ALL ELIGIBLE PRODUCTS FOR CUSTOMER REVIEWS
// ============================================================

export const getEligibleProducts = async () => {
  const response = await reviewApi.get("/eligible");

  return response.data;
};

// ============================================================
// GET PRODUCT REVIEWS
// ============================================================

export const getProductReviews = async (productId) => {
  const response = await reviewApi.get(
    `/product/${productId}`
  );

  return response.data;
};

// ============================================================
// CREATE REVIEW
// ============================================================

export const createReview = async (productId, reviewData) => {
  const response = await reviewApi.post(
    `/product/${productId}`,
    reviewData
  );

  return response.data;
};

// ============================================================
// UPDATE OWN REVIEW
// ============================================================

export const updateReview = async (reviewId, reviewData) => {
  const response = await reviewApi.put(
    `/${reviewId}`,
    reviewData
  );

  return response.data;
};

// ============================================================
// DELETE OWN REVIEW
// ============================================================

export const deleteReview = async (reviewId) => {
  const response = await reviewApi.delete(
    `/${reviewId}`
  );

  return response.data;
};

// ============================================================
// EXPORT API INSTANCE
// ============================================================

export default reviewApi;