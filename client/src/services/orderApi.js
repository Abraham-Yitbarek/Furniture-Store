
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const orderApi = axios.create({
  baseURL: `${API_URL}/orders`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach authentication token
orderApi.interceptors.request.use(
  (config) => {
    const stored = localStorage.getItem("fernwood_user");

    if (stored) {
      try {
        const userData = JSON.parse(stored);

        if (userData.token) {
          config.headers.Authorization = `Bearer ${userData.token}`;
        }
      } catch (error) {
        console.error("Authentication data error:", error);
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Get customer's orders
export const getCustomerOrders = async () => {
  try {
    const { data } = await orderApi.get("/");
    return Array.isArray(data) ? data : data.orders || [];
  } catch (error) {
    console.error(
      "Get customer orders failed:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Create a customer order
export const createOrder = async (orderData) => {
  try {
    const { data } = await orderApi.post("/", orderData);
    return data;
  } catch (error) {
    console.error(
      "Create order failed:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Get a specific order
export const getOrderById = async (orderId) => {
  const { data } = await orderApi.get(`/${orderId}`);
  return data;
};

// Cancel an order
export const cancelOrder = async (orderId) => {
  const { data } = await orderApi.put(`/${orderId}/cancel`);
  return data;
};

export default orderApi;