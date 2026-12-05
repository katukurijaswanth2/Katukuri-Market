import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api",
  timeout: 15000,
});

// Get all categories
export const getAllCategories = async () => {
  const response = await API.get("/categories");
  return response.data;
};

// Get category by ID
export const getCategoryById = async (id) => {
  const response = await API.get(`/categories/${id}`);
  return response.data;
};

// Add new category (formData: categoryName + optional image)
export const createCategory = async (formData) => {
  const response = await API.post("/categories", formData);
  return response.data;
};

// Update category name only
export const updateCategoryName = async (id, categoryName) => {
  const response = await API.put(`/categories/${id}`, null, {
    params: { categoryName },
  });
  return response.data;
};

// Change (or add) category image (formData: image)
export const updateCategoryImage = async (id, formData) => {
  const response = await API.put(`/categories/${id}/image`, formData);
  return response.data;
};

// Delete category
export const deleteCategory = async (id) => {
  const response = await API.delete(`/categories/${id}`);
  return response.data;
};

// Get category image URL (use only if imageType is not null)
export const getCategoryImageUrl = (id) => {
  return `http://localhost:8080/api/categories/${id}/image`;
};

export default API;
// Function	Purpose
// getAllCategories()	Fetch all categories
// getCategoryById(id)	Fetch a category
// createCategory(formData)	Add category
// updateCategoryName(id, categoryName)	Rename category
// updateCategoryImage(id, formData)	Change category image
// deleteCategory(id)	Delete category
// getCategoryImageUrl(id)	Get category image