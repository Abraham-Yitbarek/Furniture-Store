
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const wishlistApi = axios.create({
  baseURL: `${API_URL}/wishlist`,
  headers: {
    "Content-Type": "application/json",
  },
});

// ==========================================
// AUTHENTICATION
// ==========================================

wishlistApi.interceptors.request.use(
  (config) => {
    const storedUser = localStorage.getItem("fernwood_user");

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);

        if (user?.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch (error) {
        console.error("Unable to read stored user:", error);
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================================
// ERROR HANDLING
// ==========================================

const handleApiError = (error) => {
  console.error(
    "Wishlist API error:",
    error.response?.data || error.message
  );

  // Preserve the original Axios error and its response.
  if (error.response) {
    error.message =
      error.response.data?.message ||
      error.response.data?.error ||
      error.message;
  }

  throw error;
};

// ==========================================
// GET ALL WISHLISTS
// ==========================================

export const getWishlists = async () => {
  try {
    const response = await wishlistApi.get("/");
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// ==========================================
// GET DEFAULT WISHLIST
// ==========================================

export const getDefaultWishlist = async () => {
  try {
    const response = await wishlistApi.get("/default");
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// ==========================================
// GET WISHLIST BY ID
// ==========================================

export const getWishlistById = async (wishlistId) => {
  try {
    const response = await wishlistApi.get(`/${wishlistId}`);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// ==========================================
// CREATE WISHLIST
// ==========================================

export const createWishlist = async (wishlistData) => {
  try {
    const response = await wishlistApi.post("/", wishlistData);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// ==========================================
// ADD ITEM TO WISHLIST
// ==========================================

export const addToWishlist = async ({
  wishlistId,
  productVariantId,
}) => {
  try {
    const response = await wishlistApi.post("/items", {
      wishlistId,
      productVariantId,
    });

    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// ==========================================
// REMOVE ITEM FROM WISHLIST
// ==========================================

export const removeFromWishlist = async (itemId) => {
  try {
    const response = await wishlistApi.delete(`/items/${itemId}`);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// ==========================================
// CLEAR WISHLIST
// ==========================================

export const clearWishlist = async (wishlistId) => {
  try {
    const response = await wishlistApi.delete(
      `/${wishlistId}/clear`
    );

    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// ==========================================
// UPDATE WISHLIST
// ==========================================

export const updateWishlist = async (wishlistId, wishlistData) => {
  try {
    const response = await wishlistApi.put(
      `/${wishlistId}`,
      wishlistData
    );

    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// ==========================================
// DELETE WISHLIST
// ==========================================

export const deleteWishlist = async (wishlistId) => {
  try {
    const response = await wishlistApi.delete(`/${wishlistId}`);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export default wishlistApi;