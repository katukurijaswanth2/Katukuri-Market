
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api",
  timeout: 15000,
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

// Soft delete product (Move to Recycle Bin)
export const removeProduct = async (id) => {
  const response = await API.delete(`/products/${id}`);
  return response.data;
};

// Get all deleted products (Recycle Bin)
export const getDeletedProducts = async () => {
  const response = await API.get("/products/recycle-bin");
  return response.data;
};

// Restore product from Recycle Bin
export const restoreProduct = async (id) => {
  const response = await API.put(`/products/restore/${id}`);
  return response.data;
};

// Permanently delete product from database
export const permanentlyDeleteProduct = async (id) => {
  const response = await API.delete(
    `/products/permanent-delete/${id}`
  );
  return response.data;
};

// Get product image URL
export const getProductImageUrl = (id) => {
  return `http://localhost:8080/api/products/${id}/image`;
};

export default API;
// Function	Purpose
// getAllProducts()	Fetch active products
// getProductById(id)	Fetch a product
// createProduct(formData)	Add product
// updateProduct(id, formData)	Update product
// removeProduct(id)	Move product to Recycle Bin
// getDeletedProducts()	Fetch Recycle Bin products
// restoreProduct(id)	Restore product
// permanentlyDeleteProduct(id)	Permanently delete product
// getProductImageUrl(id)	Get product image
