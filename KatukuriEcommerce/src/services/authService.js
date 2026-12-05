

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";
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

async function request(url, options) {
  let res;
  try {
    res = await fetch(url, { method: "POST", ...options });
  } catch {
    const e = new Error("Cannot reach the server. Check your connection and try again.");
    e.status = 0;
    throw e;
  }

  const text = await res.text();
  let data = text;
  try { data = text ? JSON.parse(text) : null; } catch { /* plain-text reply */ }

  if (!res.ok) {
    const err = new Error(extractMessage(data, res.status));
    err.status = res.status;
    throw err;
  }
  return data;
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
  // No Content-Type header: the browser adds the multipart boundary itself.
  return request(`${USERS}/register`, { body: fd });
}

/** 2. POST /verify-otp?email=&otp=  -> 201 + UserResponse */
export function verifyOtp(email, otp) {
  const qs = new URLSearchParams({ email, otp });
  return request(`${USERS}/verify-otp?${qs}`);
}

/** 3. POST /resend-otp?email= */
export function resendOtp(email) {
  const qs = new URLSearchParams({ email });
  return request(`${USERS}/resend-otp?${qs}`);
}

/** 4. POST /login (JSON) -> UserResponse */
export function loginUser({ email, password }) {
  return request(`${USERS}/login`, {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

/** Helper for <img src=...> */
export const profileImageUrl = (userId) => `${USERS}/${userId}/profile-image`;