import axios from "axios";
import { attachAuth } from "./authService";

const API = axios.create({
  baseURL: "http://localhost:8080/api",
  timeout: 15000,
});

// Sends "Authorization: Bearer <token>" using the same session your login saves
// (key "accessToken"), and logs the user out if the token is expired or invalid.
attachAuth(API);

export const getAllCategories = async () => {
  const response = await API.get("/categories");
  return response.data;
};

export const getCategoryById = async (id) => {
  const response = await API.get(`/categories/${id}`);
  return response.data;
};

// formData: categoryName + optional image
export const createCategory = async (formData) => {
  const response = await API.post("/categories", formData);
  return response.data;
};

export const updateCategoryName = async (id, categoryName) => {
  const response = await API.put(`/categories/${id}`, null, {
    params: { categoryName },
  });
  return response.data;
};

// formData: image
export const updateCategoryImage = async (id, formData) => {
  const response = await API.put(`/categories/${id}/image`, formData);
  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await API.delete(`/categories/${id}`);
  return response.data;
};

export const getCategoryImageUrl = (id) =>
  `http://localhost:8080/api/categories/${id}/image`;

export default API;