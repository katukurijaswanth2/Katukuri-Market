import axios from "axios";
import { attachAuth } from "./authService";

const API_BASE = "http://localhost:8080/api";

const api = axios.create({ baseURL: API_BASE });
attachAuth(api); // sends the Bearer token and handles an expired token

export const getAllUsers = async () => {
  try {
    const response = await api.get("/users");
    return response.data;
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
};