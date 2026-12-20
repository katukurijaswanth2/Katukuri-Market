import axios from "axios";

const BASE_URL = "http://localhost:8080/api";

const API = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Attaching the JWT to every request.
// The backend reads the user from the token, so no userId is ever sent
// in a request body.

const TOKEN_KEY = "accessToken";

API.interceptors.request.use((config) => {
  const token =
    localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Every order endpoint returns an order (or a list of orders) like:
// {
//   orderId, userId, status, totalAmount, shippingAddress, createdAt,
//   orderItems: [{ productId, productName, quantity, priceAtPurchase, subtotal }]
// }
// status is one of: PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED

// Place an order from my cart (201 Created).
// The cart is cleared by the backend, so refresh the cart afterwards.
export const placeOrder = async (shippingAddress) => {
  const response = await API.post("/orders/place", { shippingAddress });
  return response.data;
};

// Get my orders, newest first
export const getMyOrders = async () => {
  const response = await API.get("/orders/my");
  return response.data;
};

// Get all orders of a user, newest first (that user, or an admin)
export const getUserOrders = async (userId) => {
  const response = await API.get(`/orders/user/${userId}`);
  return response.data;
};

// Get one order (the owner, or an admin)
export const getOrderById = async (orderId) => {
  const response = await API.get(`/orders/${orderId}`);
  return response.data;
};

// Cancel an order (the owner, or an admin).
// Only allowed while the order is PENDING or CONFIRMED.
export const cancelOrder = async (orderId) => {
  const response = await API.put(`/orders/${orderId}/cancel`);
  return response.data;
};

// ---------- Admin only ----------

// Get every order from every customer, newest first
export const getAllOrders = async () => {
  const response = await API.get("/orders");
  return response.data;
};

// Update the status of an order.
// status: PENDING, CONFIRMED, SHIPPED, DELIVERED or CANCELLED
// A CANCELLED or DELIVERED order cannot be changed.
export const updateOrderStatus = async (orderId, status) => {
  const response = await API.put(`/orders/${orderId}/status`, { status });
  return response.data;
};

export default API;