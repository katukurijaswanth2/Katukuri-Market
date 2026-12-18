import axios from "axios";

const BASE_URL = "http://localhost:8080/api";

const API = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Attaching the JWT to every request.
// The backend reads the user from the token, so no userId is ever sent.

const TOKEN_KEY = "accessToken";

API.interceptors.request.use((config) => {
  const token =
    localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Every cart endpoint returns the full cart:
// { cartId, userId, cartItems: [{ productId, quantity }] }

// Get my cart (call right after login and on page refresh)
export const getCart = async () => {
  const response = await API.get("/cart");
  return response.data;
};

// Add a product to my cart (if already in the cart, quantity is increased)
export const addToCart = async (productId, quantity = 1) => {
  const response = await API.post("/cart/add", { productId, quantity });
  return response.data;
};

// Set the exact quantity of a product (0 or less removes the item)
export const updateCartQuantity = async (productId, quantity) => {
  const response = await API.put("/cart/update", { productId, quantity });
  return response.data;
};

// Remove one product from my cart
export const removeFromCart = async (productId) => {
  const response = await API.delete(`/cart/items/${productId}`);
  return response.data;
};

// Clear my whole cart
export const clearCart = async () => {
  const response = await API.delete("/cart/clear");
  return response.data;
};

export default API;