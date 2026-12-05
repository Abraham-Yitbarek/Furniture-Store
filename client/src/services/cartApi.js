import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const cartApi = axios.create({
  baseURL: `${API_URL}/cart`,
  headers: {
    "Content-Type": "application/json",
  },
});

cartApi.interceptors.request.use((config) => {
  const stored = localStorage.getItem("fernwood_user");

  if (stored) {
    const { token } = JSON.parse(stored);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

export const addToCart = async (item) => {
  const { data } = await cartApi.post("/items", item);
  return data;
};

export const getCart = async () => {
  const { data } = await cartApi.get("/");
  return data.cart;
};

export const updateCartItem = async (itemId, quantity) => {
  const { data } = await cartApi.put(`/items/${itemId}`, { quantity });
  return data;
};

export const removeFromCart = async (itemId) => {
  const { data } = await cartApi.delete(`/items/${itemId}`);
  return data;
};

export const clearCart = async () => {
  const { data } = await cartApi.delete("/clear");
  return data;
};