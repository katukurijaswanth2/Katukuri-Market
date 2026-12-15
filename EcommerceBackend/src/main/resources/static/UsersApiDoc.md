# User API Documentation

**Base URL:** `http://localhost:8080/api/users`

| # | Method | Endpoint | Purpose | Auth | Content type |
|---|---|---|---|---|---|
| 1 | POST | `/register` | Submit details and receive an OTP by email | Public | `multipart/form-data` |
| 2 | POST | `/verify-otp` | Verify the OTP and create the account | Public | query params |
| 3 | POST | `/resend-otp` | Send a new OTP | Public | query params |
| 4 | POST | `/login` | Log in and receive a JWT access token | Public | `application/json` |
| 5 | GET | `/` | Get all users | **Admin only** | none |
| 6 | GET | `/{userId}` | Get one user | **Owner or Admin** | none |
| 7 | GET | `/{userId}/profile-image` | Get the profile image | Public | none |

**Registration is a two-step process.** Nothing is saved in the database until the OTP is verified.

```
Step 1: POST /register     -> details collected, OTP emailed
Step 2: POST /verify-otp   -> OTP correct -> account created (role = USER)
Step 3: POST /login        -> receive a JWT access token
```

**OTP rules:** 6 digits, valid for 5 minutes, 5 wrong attempts allowed, 60 seconds between OTP emails. Pending details are kept for 10 minutes.

---

## Authentication

The API is **stateless** and uses **JWT bearer tokens**. There are no sessions or cookies.

1. Call `POST /login` to get an `accessToken`.
2. Send it in the `Authorization` header of every protected request:

```
Authorization: Bearer <accessToken>
```

| Item | Value |
|---|---|
| Token type | JWT (HS256 signed) |
| Lifetime | 900 seconds (15 minutes) by default. The exact value is returned as `expiresIn` at login |
| Refresh | Not supported yet. When the token expires, log in again |
| Roles | `USER` (default for every new account) and `ADMIN` |

**Token payload (for reference).** The payload is only Base64 encoded, not encrypted, so anyone can read it. It never contains the password.

| Claim | Meaning |
|---|---|
| `sub` | The user's email |
| `uid` | The user's ID |
| `roles` | `["ROLE_USER"]` or `["ROLE_ADMIN"]` |
| `iss` | Issuer (from `jwt.issuer`) |
| `iat` / `exp` | Issued at / expires at (epoch seconds) |

**Roles.** Every new account is created with role `USER`. An `ADMIN` can only be created by changing the role directly in the database.

**Responses from the security layer (any protected endpoint):**

| Status | When |
|---|---|
| 401 Unauthorized | Token is missing, malformed, tampered with, or expired. Log in again |
| 403 Forbidden | Token is valid but the user's role or identity is not allowed to access this resource |

These 401 and 403 responses come from Spring Security and may have an empty body, so rely on the status code rather than a message.

---

## 1. Register

Collects the user's details and emails an OTP. **No user is saved yet.** Public.

**`POST /api/users/register`**
Content-Type: `multipart/form-data`

| Field | Type | Required | Rules |
|---|---|---|---|
| `firstName` | text | yes | max 50 characters |
| `lastName` | text | yes | max 50 characters |
| `email` | text | yes | valid email format |
| `password` | text | yes | 8 to 100 characters |
| `phoneNumber` | text | yes | exactly 10 digits (duplicates allowed) |
| `profileImage` | file | no | JPEG, PNG or WEBP, max 2 MB |

The role is **not** accepted from the client. It is always set to `USER`.

**Request**
```bash
curl -X POST "http://localhost:8080/api/users/register" \
  -F "firstName=John" \
  -F "lastName=Doe" \
  -F "email=john@gmail.com" \
  -F "password=Pass@1234" \
  -F "phoneNumber=9876543210" \
  -F "profileImage=@/path/to/photo.jpg"
```

**Success: `200 OK`**
```
OTP sent to john@gmail.com. Verify it within 5 minutes to complete registration.
```

**Errors**

| Status | Message | When |
|---|---|---|
| 400 | Could not send OTP to this email address | Email is invalid or unreachable |
| 400 | Only JPEG, PNG and WEBP images are allowed | Wrong image type |
| 400 | Profile image must be smaller than 2 MB | Image too large |
| 400 | Unable to read profile image | File could not be read |
| 409 | Email already registered | Account already exists |
| 429 | Please wait before requesting another OTP | Another OTP was sent less than 60 seconds ago |

---

## 2. Verify OTP

Checks the OTP. If it is correct, the user is saved in the database with role `USER`. Public.

**`POST /api/users/verify-otp`**

| Param | Type | Required | Rules |
|---|---|---|---|
| `email` | query | yes | the same email used in register |
| `otp` | query | yes | 6 digits |

**Request**
```bash
curl -X POST "http://localhost:8080/api/users/verify-otp?email=john@gmail.com&otp=482913"
```

**Success: `201 Created`**
```json
{
  "userId": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@gmail.com",
  "phoneNumber": "9876543210",
  "profileImageContentType": "image/jpeg",
  "emailVerified": true,
  "role": "USER",
  "createdAt": "2026-12-01T10:30:00"
}
```

No token is returned here. The user must call `/login` next.

**Errors**

| Status | Message | When |
|---|---|---|
| 400 | Invalid OTP | Wrong code (up to 5 tries) |
| 400 | OTP expired or not requested | More than 5 minutes passed |
| 400 | Registration expired or not found. Please register again | More than 10 minutes passed, or the email never registered |
| 409 | Email already registered | Account already exists |
| 429 | Too many wrong attempts. Request a new OTP | More than 5 wrong tries |

---

## 3. Resend OTP

Sends a new OTP for a registration that is still pending. Public.

**`POST /api/users/resend-otp`**

| Param | Type | Required | Rules |
|---|---|---|---|
| `email` | query | yes | the email used in register |

**Request**
```bash
curl -X POST "http://localhost:8080/api/users/resend-otp?email=john@gmail.com"
```

**Success: `200 OK`**
```
OTP re-sent to john@gmail.com
```

**Errors**

| Status | Message | When |
|---|---|---|
| 400 | Registration expired or not found. Please register again | No pending registration for this email |
| 400 | Could not send OTP to this email address | Email is unreachable |
| 429 | Please wait before requesting another OTP | Resend within 60 seconds |

---

## 4. Login

Verifies the email and password and returns a JWT access token. Public.

**`POST /api/users/login`**
Content-Type: `application/json`

**Request body**

| Field | Type | Required | Rules |
|---|---|---|---|
| `email` | string | yes | valid email format |
| `password` | string | yes | not blank |

```json
{
  "email": "john@gmail.com",
  "password": "Pass@1234"
}
```

**Request**
```bash
curl -X POST "http://localhost:8080/api/users/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"john@gmail.com","password":"Pass@1234"}'
```

**Success: `200 OK`**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJlY29tbWVyY2UtYXBpIiwic3ViIjoiam9obkBnbWFpbC5jb20ifQ.xxxxxxxxxxxx",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "user": {
    "userId": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@gmail.com",
    "phoneNumber": "9876543210",
    "profileImageContentType": "image/jpeg",
    "emailVerified": true,
    "role": "USER",
    "createdAt": "2026-12-01T10:30:00"
  }
}
```

**Errors**

| Status | Message | When |
|---|---|---|
| 400 | Validation message (for example "Email is required") | Missing or badly formatted field |
| 401 | Invalid email or password | Wrong email or wrong password |
| 403 | Email not verified | The account exists but its email is not verified |

**Using the token**
```bash
curl "http://localhost:8080/api/users/1" \
  -H "Authorization: Bearer <accessToken>"
```

---

## 5. Get All Users

**Admin only.** Requires a token whose role is `ADMIN`.

**`GET /api/users`**

```bash
curl "http://localhost:8080/api/users" \
  -H "Authorization: Bearer <adminAccessToken>"
```

**Success: `200 OK`** returns an array of user objects (same shape as `UserResponse` below). Passwords and image bytes are never included.

| Status | When |
|---|---|
| 401 | No token, or token invalid or expired |
| 403 | Token is valid but the role is `USER` |

---

## 6. Get User by ID

**Owner or Admin.** A user can read only their own record. An `ADMIN` can read any record.

**`GET /api/users/{userId}`**

| Param | Type | Required |
|---|---|---|
| `userId` | path | yes |

```bash
curl "http://localhost:8080/api/users/1" \
  -H "Authorization: Bearer <accessToken>"
```

**Success: `200 OK`** returns one user object.

| Status | Message | When |
|---|---|---|
| 401 | none | No token, or token invalid or expired |
| 403 | none | A `USER` asked for a different user's ID |
| 404 | User not found | No user with this ID (visible to admins and to the owner only) |

---

## 7. Get Profile Image

Public, so it can be used directly in an `<img>` tag without an `Authorization` header.

**`GET /api/users/{userId}/profile-image`**

| Param | Type | Required |
|---|---|---|
| `userId` | path | yes |

```bash
curl "http://localhost:8080/api/users/1/profile-image" --output photo.jpg
```

**Success: `200 OK`** returns the raw image bytes with `Content-Type` set to `image/jpeg`, `image/png` or `image/webp`. It can be used directly in HTML:

```html
<img src="http://localhost:8080/api/users/1/profile-image" />
```

| Status | Message | When |
|---|---|---|
| 404 | User not found | No user with this ID |
| 404 | Profile image not found | User has no profile image |

---

## Response Object: `UserResponse`

| Field | Type | Description |
|---|---|---|
| `userId` | number | Unique ID |
| `firstName` | string | First name |
| `lastName` | string | Last name |
| `email` | string | Lowercase email |
| `phoneNumber` | string | 10-digit phone number |
| `profileImageContentType` | string or null | Image MIME type, null if no image |
| `emailVerified` | boolean | `true` for every user created through OTP |
| `role` | string | `USER` or `ADMIN` |
| `createdAt` | datetime | When the account was created |

## Response Object: `LoginResponse`

| Field | Type | Description |
|---|---|---|
| `accessToken` | string | The JWT. Send it as `Authorization: Bearer <accessToken>` |
| `tokenType` | string | Always `Bearer` |
| `expiresIn` | number | Token lifetime in seconds (900 by default) |
| `user` | `UserResponse` | The logged-in user's details |

## Frontend Flow

```
1. User fills the registration form      -> POST /register
2. Show an "Enter OTP" screen (keep the email in memory)
3. User types the 6-digit code            -> POST /verify-otp
4. If the OTP expired                     -> POST /resend-otp, then verify again
5. On 201 Created, send the user to login -> POST /login
6. Store accessToken (and expiresIn) from the login response
7. Send "Authorization: Bearer <accessToken>" on every protected request
8. On any 401 response (token expired or invalid), clear the stored token
   and send the user back to the login screen
9. Use user.role to show or hide admin screens in the UI.
   The server enforces access, so this is only for display
```