import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const getProducts = async () => {
  const { data } = await axios.get(`${API_URL}/catalog/products`);
  return data.products || [];
};

export const getProductById = async (id) => {
  const { data } = await axios.get(`${API_URL}/catalog/products/${id}`);
  return data.product;
};

export const getProductBySlug = async (slug) => {
  const { data } = await axios.get(
    `${API_URL}/catalog/products/slug/${encodeURIComponent(slug)}`
  );
  return data.product;
};

export const getProductVariants = async (productId) => {
  const { data } = await axios.get(
    `${API_URL}/catalog/products/${productId}/variants`
  );
  return data.variants || [];
};