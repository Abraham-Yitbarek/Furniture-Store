
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const authApi = axios.create({
  baseURL: `${API_URL}/auth`,
  headers: {
    "Content-Type": "application/json",
  },
});

export const registerUser = async (userData) => {
  const { data } = await authApi.post("/register", userData);
  return data;
};

export const loginUser = async (credentials) => {
  const { data } = await authApi.post("/login", credentials);
  return data;
};