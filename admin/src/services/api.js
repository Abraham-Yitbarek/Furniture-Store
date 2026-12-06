
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// ============================================================
// AUTHENTICATION INTERCEPTOR
// ============================================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("fernwood_admin_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ============================================================
// DASHBOARD API
// ============================================================

export const getDashboard = async () => {
  const response = await api.get("/admin/dashboard");
  return response.data;
};

// ============================================================
// ADMIN CUSTOMER API
// ============================================================

export const getAdminCustomers = async () => {
  const response = await api.get("/admin/customers");
  return response.data;
};

export const getAdminCustomerById = async (id) => {
  const response = await api.get(`/admin/customers/${id}`);
  return response.data;
};

export const getAdminCustomerOrders = async (id) => {
  const response = await api.get(`/admin/customers/${id}/orders`);
  return response.data;
};

// ============================================================
// ADMIN INVENTORY API
// ============================================================

export const getInventory = async () => {
  const response = await api.get("/inventory");
  return response.data;
};

export const getLowStockInventory = async () => {
  const response = await api.get("/inventory/low-stock");
  return response.data;
};

export const updateInventory = async (id, data) => {
  const response = await api.put(`/inventory/${id}`, data);
  return response.data;
};

export const addInventoryStock = async (id, quantity) => {
  const response = await api.put(`/inventory/${id}/add`, {
    quantity,
  });
  return response.data;
};

export const removeInventoryStock = async (id, quantity) => {
  const response = await api.put(`/inventory/${id}/remove`, {
    quantity,
  });
  return response.data;
};

// ============================================================
// ADMIN REVIEWS API
// ============================================================

// Get all customer reviews
export const getAdminReviews = async () => {
  const response = await api.get("/reviews/admin");
  return response.data;
};

// Get a single customer review
export const getAdminReviewById = async (id) => {
  const response = await api.get(`/reviews/admin/${id}`);
  return response.data;
};

// Delete a customer review
export const deleteAdminReview = async (id) => {
  const response = await api.delete(`/reviews/admin/${id}`);
  return response.data;
};

export default api;