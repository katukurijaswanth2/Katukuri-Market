# User API Documentation
 
**Base URL:** `http://localhost:8080/api/users`
 
| # | Method | Endpoint | Purpose | Content type |
|---|---|---|---|---|
| 1 | POST | `/register` | Submit details and receive an OTP by email | `multipart/form-data` |
| 2 | POST | `/verify-otp` | Verify the OTP and create the account | query params |
| 3 | POST | `/resend-otp` | Send a new OTP | query params |
| 4 | POST | `/login` | Log in | `application/json` |
| 5 | GET | `/` | Get all users | none |
| 6 | GET | `/{userId}` | Get one user | none |
| 7 | GET | `/{userId}/profile-image` | Get the profile image | none |
 
**Registration is a two-step process.** Nothing is saved in the database until the OTP is verified.
 
```
Step 1: POST /register     -> details collected, OTP emailed
Step 2: POST /verify-otp   -> OTP correct -> account created
```
 
**OTP rules:** 6 digits, valid for 5 minutes, 5 wrong attempts allowed, 60 seconds between OTP emails. Pending details are kept for 10 minutes.
 
---
 
## 1. Register
 
Collects the user's details and emails an OTP. **No user is saved yet.**
 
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
 
Checks the OTP. If it is correct, the user is saved in the database.
 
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
  "createdAt": "2026-12-01T10:30:00"
}
```
 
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
 
Sends a new OTP for a registration that is still pending.
 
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
 
**`POST /api/users/login`**
Content-Type: `application/json`
 
**Request body**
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
  "userId": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@gmail.com",
  "phoneNumber": "9876543210",
  "profileImageContentType": "image/jpeg",
  "emailVerified": true,
  "createdAt": "2026-12-01T10:30:00"
}
```
 
**Errors**
 
| Status | Message | When |
|---|---|---|
| 401 | Invalid email or password | Wrong email or wrong password |
 
---
 
## 5. Get All Users
 
**`GET /api/users`**
 
```bash
curl "http://localhost:8080/api/users"
```
 
**Success: `200 OK`** returns an array of user objects (same shape as above). Passwords and image bytes are never included.
 
---
 
## 6. Get User by ID
 
**`GET /api/users/{userId}`**
 
| Param | Type | Required |
|---|---|---|
| `userId` | path | yes |
 
```bash
curl "http://localhost:8080/api/users/1"
```
 
**Success: `200 OK`** returns one user object.
 
| Status | Message | When |
|---|---|---|
| 404 | User not found | No user with this ID |
 
---
 
## 7. Get Profile Image
 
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
| `createdAt` | datetime | When the account was created |
 
## Frontend Flow
 
```
1. User fills the registration form      -> POST /register
2. Show an "Enter OTP" screen (keep the email in memory)
3. User types the 6-digit code            -> POST /verify-otp
4. If the OTP expired                     -> POST /resend-otp, then verify again
5. On 201 Created, send the user to login -> POST /login
```
 
 