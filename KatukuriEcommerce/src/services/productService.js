import axios from "axios";

const BASE_URL = "http://localhost:8080/api";

const API = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Attaching the JWT to every request.

const TOKEN_KEY = "accessToken";

API.interceptors.request.use((config) => {
  const token =
    localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Get all active products
export const getAllProducts = async () => {
  const response = await API.get("/products");
  return response.data;
};

// Get product by ID
export const getProductById = async (id) => {
  const response = await API.get(`/products/${id}`);
  return response.data;
};

// Add new product (formData is multipart: fields + "image" file)
// Don't set Content-Type manually; axios adds the multipart boundary itself.
export const createProduct = async (formData) => {
  const response = await API.post("/products", formData);
  return response.data;
};

// Update product by ID
export const updateProduct = async (id, formData) => {
  const response = await API.put(`/products/${id}`, formData);
  return response.data;
};

// Soft delete product
export const removeProduct = async (id) => {
  const response = await API.delete(`/products/${id}`);
  return response.data;
};

// Get all deleted products
export const getDeletedProducts = async () => {
  const response = await API.get("/products/recycle-bin");
  return response.data;
};

// Restore product
export const restoreProduct = async (id) => {
  const response = await API.put(`/products/restore/${id}`);
  return response.data;
};

// Permanently delete product
export const permanentlyDeleteProduct = async (id) => {
  const response = await API.delete(`/products/permanent-delete/${id}`);
  return response.data;
};

// Get product image URL
export const getProductImageUrl = (id) => {
  return `${BASE_URL}/products/${id}/image`;
};

export default API;