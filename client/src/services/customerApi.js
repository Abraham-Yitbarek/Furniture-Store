
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const customerApi = axios.create({
  baseURL: `${API_URL}/customer`,
  headers: {
    "Content-Type": "application/json",
  },
});

customerApi.interceptors.request.use((config) => {
  const stored = localStorage.getItem("fernwood_user");

  if (stored) {
    try {
      const { token } = JSON.parse(stored);

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Unable to read authentication data:", error);
    }
  }

  return config;
});

// Customer profile
export const getCustomerProfile = async () => {
  const { data } = await customerApi.get("/profile");
  return data.customer;
};

export const updateCustomerProfile = async (profileData) => {
  const { data } = await customerApi.put("/profile", profileData);
  return data;
};

// Customer addresses
export const getCustomerAddresses = async () => {
  const { data } = await customerApi.get("/addresses");
  return data.addresses || [];
};

export const createCustomerAddress = async (addressData) => {
  const { data } = await customerApi.post("/addresses", addressData);
  return data;
};

export const updateCustomerAddress = async (id, addressData) => {
  const { data } = await customerApi.put(
    `/addresses/${id}`,
    addressData
  );
  return data;
};

export const deleteCustomerAddress = async (id) => {
  const { data } = await customerApi.delete(`/addresses/${id}`);
  return data;
};

export const setDefaultCustomerAddress = async (id) => {
  const { data } = await customerApi.put(
    `/addresses/${id}/default`
  );
  return data;
};

export default customerApi;