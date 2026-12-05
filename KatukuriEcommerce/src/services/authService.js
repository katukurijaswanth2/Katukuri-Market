import axios from "axios";

const BASE_URL = "http://localhost:8080";

const API = axios.create({
  baseURL: `${BASE_URL}/api/users`,
  timeout: 15000,
});

const USERS = `${BASE_URL}/api/users`;

/** Pulls a readable message out of whatever the backend returned. */
function extractMessage(data, status) {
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

/** 2. POST /verify-otp?email=&otp=  -> 201 + UserResponse */
export function verifyOtp(email, otp) {
  return request(() => API.post("/verify-otp", null, { params: { email, otp } }));
}

/** 3. POST /resend-otp?email= */
export function resendOtp(email) {
  return request(() => API.post("/resend-otp", null, { params: { email } }));
}

/** 4. POST /login (JSON) -> UserResponse */
export function loginUser({ email, password }) {
  // axios sends JSON and sets Content-Type: application/json automatically
  return request(() => API.post("/login", { email, password }));
}

/** Helper for <img src=...> */
export const profileImageUrl = (userId) => `${USERS}/${userId}/profile-image`;