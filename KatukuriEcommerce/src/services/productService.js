
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api",
  timeout: 15000,
});

// Get all products
export const getAllProducts = async () => {
  const response = await API.get("/products");
  return response.data;
};

// Get product by ID
export const getProductById = async (id) => {
  const response = await API.get(`/products/${id}`);
  return response.data;
};

// Add new product
export const createProduct = async (formData) => {
  const response = await API.post("/products", formData);
  return response.data;
};

// Update product by ID
export const updateProduct = async (id, formData) => {
  const response = await API.put(
    `/products/${id}`,
    formData
  );
  return response.data;
};

// Delete product by ID
export const removeProduct = async (id) => {
  const response = await API.delete(`/products/${id}`);
  return response.data;
};

// Get product image
export const getProductImageUrl = (id) => {
  return `http://localhost:8080/api/products/${id}/image`;
};

export default API;
