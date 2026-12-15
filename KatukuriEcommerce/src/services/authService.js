import axios from "axios";

const BASE_URL = "http://localhost:8080";

const API = axios.create({
  baseURL: `${BASE_URL}/api/users`,
  timeout: 15000,
});

const USERS = `${BASE_URL}/api/users`;

/* ------------------------------------------------------------------ */
/*  Session storage (JWT)                                              */
/* ------------------------------------------------------------------ */

const TOKEN_KEY = "accessToken";
const USER_KEY = "currentUser";
const EXPIRES_KEY = "tokenExpiresAt";

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(EXPIRES_KEY);
}

function saveSession({ accessToken, expiresIn, user }) {
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(EXPIRES_KEY, String(Date.now() + expiresIn * 1000));
}

/** Returns the token, or null if there is none or it has expired. */
export function getToken() {
  const expiresAt = Number(localStorage.getItem(EXPIRES_KEY));
  if (expiresAt && Date.now() >= expiresAt) {
    clearSession();
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
}

/** The logged-in user (UserResponse, includes role), or null. */
export function getCurrentUser() {
  if (!getToken()) return null;
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export const isLoggedIn = () => getToken() !== null;
export const isAdmin = () => getCurrentUser()?.role === "ADMIN";

/** JWTs are stateless, so logging out just means forgetting the token. */
export function logout() {
  clearSession();
  window.dispatchEvent(new Event("auth:logout"));
}

/**
 * Adds the interceptors that send "Authorization: Bearer <token>" and handle an
 * expired token. Already applied to API below. Call it on any other axios
 * instance (for example in productService.js) so its calls carry the token too:
 *     import { attachAuth } from "./authService";
 *     attachAuth(productApi);
 */
export function attachAuth(instance) {
  instance.interceptors.request.use((config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  instance.interceptors.response.use(
    (res) => res,
    (error) => {
      // 401 on a request that carried a token = token expired or invalid.
      // (A wrong password at /login has no token on the request, so it is ignored.)
      if (error.response?.status === 401 && error.config?.headers?.Authorization) {
        clearSession();
        window.dispatchEvent(new Event("auth:logout"));
      }
      return Promise.reject(error);
    }
  );
}

attachAuth(API);

/* ------------------------------------------------------------------ */
/*  Error handling (same as before, plus 401/403 with an empty body)   */
/* ------------------------------------------------------------------ */

/** Pulls a readable message out of whatever the backend returned. */
function extractMessage(data, status) {
  // Spring Security's own 401/403 responses have no body
  if (!data && status === 401) return "Your session has expired. Please log in again.";
  if (!data && status === 403) return "You do not have permission to do this.";
  if (!data) return `Something went wrong (status ${status}). Please try again.`;
  if (typeof data === "string") return data;

  const errs = data.errors || data.fieldErrors || data.validationErrors;
  if (errs) {
    if (Array.isArray(errs)) {
      return errs.map((e) => (typeof e === "string" ? e : e.defaultMessage || e.message)).join("\n");
    }
    return Object.values(errs).join("\n");
  }
  const values = Object.values(data);
  if (!data.message && !data.error && values.length && values.every((v) => typeof v === "string")) {
    return values.join("\n");
  }
  return data.message || data.error || data.detail || `Request failed (status ${status}).`;
}

/** Runs an axios call and converts any failure into an Error with a readable message and .status */
async function request(call) {
  try {
    const res = await call();
    // Empty body (e.g. 204) -> null, same as before
    return res.data === "" ? null : res.data;
  } catch (error) {
    if (error.response) {
      const err = new Error(extractMessage(error.response.data, error.response.status));
      err.status = error.response.status;
      throw err;
    }
    // No response: server unreachable, timeout, CORS, etc.
    const err = new Error("Cannot reach the server. Check your connection and try again.");
    err.status = 0;
    throw err;
  }
}

/* ------------------------------------------------------------------ */
/*  Sign up (public, unchanged)                                        */
/* ------------------------------------------------------------------ */

/** 1. POST /register  (multipart/form-data) -> emails an OTP */
export function registerUser({ firstName, lastName, email, password, phoneNumber, profileImage }) {
  const fd = new FormData();
  fd.append("firstName", firstName);
  fd.append("lastName", lastName);
  fd.append("email", email);
  fd.append("password", password);
  fd.append("phoneNumber", phoneNumber);
  if (profileImage) fd.append("profileImage", profileImage);
  // No Content-Type header: axios/the browser adds the multipart boundary itself.
  return request(() => API.post("/register", fd));
}

/** 2. POST /verify-otp?email=&otp=  -> 201 + UserResponse (role "USER"). No token yet: the user logs in next. */
export function verifyOtp(email, otp) {
  return request(() => API.post("/verify-otp", null, { params: { email, otp } }));
}

/** 3. POST /resend-otp?email= */
export function resendOtp(email) {
  return request(() => API.post("/resend-otp", null, { params: { email } }));
}

/* ------------------------------------------------------------------ */
/*  Login (public) -> stores the JWT                                   */
/* ------------------------------------------------------------------ */

/**
 * 4. POST /login (JSON) -> { accessToken, tokenType, expiresIn, user }
 * Saves the token and resolves with the user (UserResponse, includes role),
 * so existing code that used the returned user keeps working.
 * Errors: 401 "Invalid email or password", 403 "Email not verified".
 */
// export async function loginUser({ email, password }) {
//   const data = await request(() =>
//     API.post("/login", { email: email.trim().toLowerCase(), password })
//   );
//   saveSession(data);
//   return data.user;
// }
export async function loginUser({ email, password }) {
  const data = await request(() =>
    API.post("/login", { email: email.trim().toLowerCase(), password })
  );
  saveSession(data);
  window.dispatchEvent(new Event("auth:login"));   // 
  return data.user;
}

/* ------------------------------------------------------------------ */
/*  Protected endpoints (token is attached automatically)              */
/* ------------------------------------------------------------------ */

/** GET /api/users: ADMIN only (a normal user gets 403). */
export function getAllUsers() {
  return request(() => API.get("/"));
}

/** GET /api/users/{id}: the owner or an ADMIN. */
export function getUserById(userId) {
  return request(() => API.get(`/${userId}`));
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Helper for <img src=...>. Public, so no token is needed. */
export const profileImageUrl = (userId) => `${USERS}/${userId}/profile-image`;