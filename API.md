# Sara7a API Documentation

Base URL (local): `http://localhost:<PORT>`  
Default port is configured via environment (`PORT` / config service).

## Response Format

Most endpoints return:

```json
{
  "data": <any>,
  "message": "..."
}
```

Errors are returned by the global error handler as:

```json
{
  "message": "Error message",
  "stack": "..." // only in non-production
}
```

Validation errors (Zod) return the parsed validation message in `message`.

## Authentication

Protected endpoints require a JWT in the `Authorization` header:

```http
Authorization: Bearer <token>
```

Token types used by the API:
- **Access token**: used for protected user/message routes.
- **Refresh token**: used for `/auth/rotate-token` and `/auth/logout`.

---

## Auth

### 1) Sign Up
- **POST** `/auth/signup`
- **Auth:** No
- **Body (JSON):**

```json
{
  "firstName": "Ahmed",
  "lastName": "Hassan",
  "email": "ahmed@example.com",
  "password": "secret123",
  "phone": "+201001234567",
  "gender": 1
}
```

**Field rules:**
- `firstName`: string, min 5 chars
- `lastName`: string, min 5 chars
- `email`: valid email
- `password`: string, 5-20 chars
- `phone`: E.164 format (e.g. `+201001234567`)
- `gender`: enum value (from app enums)

**Success (201):**
```json
{
  "data": null,
  "message": "User created successfully"
}
```

**Notes:**
- Creates a system user and sends an OTP to the email for confirmation.

---

### 2) Confirm Email
- **POST** `/auth/confirm-email`
- **Auth:** No
- **Body (JSON):**

```json
{
  "email": "ahmed@example.com",
  "otp": "123456"
}
```

**Success (200):**
```json
{
  "data": null,
  "message": "email confirmed"
}
```

---

### 3) Resend OTP
- **POST** `/auth/resend-otp`
- **Auth:** No
- **Body (JSON):**

```json
{
  "email": "ahmed@example.com",
  "subject": "CONFIRM_EMAIL"
}
```

**Success (200):**
```json
{
  "data": null,
  "message": "New OTP send to..."
}
```

**Notes:**
- `subject` must be a valid value from `emailEnum`.
- OTP can be resent only when the previous OTP is no longer valid.

---

### 4) Login
- **POST** `/auth/login`
- **Auth:** No
- **Body (JSON):**

```json
{
  "email": "ahmed@example.com",
  "password": "secret123"
}
```

**Success (200):**
```json
{
  "data": {
    "accessToken": "<jwt>",
    "refreshToken": "<jwt>"
  },
  "message": "you logged in successfully"
}
```

---

### 5) Login With Google
- **POST** `/auth/loginWithGmail`
- **Auth:** No
- **Body (JSON):**

```json
{
  "idToken": "<google-id-token>"
}
```

**Success (200/201):**
```json
{
  "data": {
    "accessToken": "<jwt>",
    "refreshToken": "<jwt>"
  },
  "message": "you logged in successfully"
}
```

**Notes:**
- Returns `201` when a new user is created, `200` when an existing user logs in.

---

### 6) Rotate Access Token
- **GET** `/auth/rotate-token`
- **Auth:** Yes (Refresh token)

**Headers:**
```http
Authorization: Bearer <refresh_token>
```

**Success (200):**
```json
{
  "data": "<new_access_token>",
  "message": "new access token returned"
}
```

---

### 7) Logout
- **POST** `/auth/logout`
- **Auth:** Yes (Refresh token)

**Headers:**
```http
Authorization: Bearer <refresh_token>
```

**Body (JSON, optional):**
```json
{
  "action": "DEVICE"
}
```

**Success (200):**
```json
{
  "data": null,
  "message": { "message": "user logged out" }
}
```

**Notes:**
- `action` uses `logoutEnum` values (e.g. logout current device / all devices depending on enum).

---

## User

### 8) Get My Profile
- **GET** `/user/profile`
- **Auth:** Yes (Access token, role: user)

**Headers:**
```http
Authorization: Bearer <access_token>
```

**Success (200):**
```json
{
  "data": { /* authenticated user object */ },
  "message": "Profile fetched successfully"
}
```

---

### 9) Get User Profile by ID
- **GET** `/user/user-profile/:userId`
- **Auth:** No
- **Params:**
  - `userId` (string, 24 chars Mongo ObjectId)

**Example:** `/user/user-profile/664f1b2c3d4e5f6789012345`

**Success (200):**
```json
{
  "data": { /* user profile */ },
  "message": "Profile fetched successfully"
}
```

---

### 10) Get Admin Profile
- **GET** `/user/admin-profile`
- **Auth:** Yes (Access token, role: admin)

**Headers:**
```http
Authorization: Bearer <access_token>
```

**Success (200):**
```json
{
  "data": { /* authenticated admin user object */ },
  "message": "Profile fetched successfully"
}
```

---

### 11) Update User
- **PUT** `/user/update`
- **Auth:** Yes (Access token)

**Headers:**
```http
Authorization: Bearer <access_token>
```

**Body (JSON):** fields to update (handled by `userService.updateUser`).

**Success (201):**
```json
{
  "data": { /* update result */ },
  "message": "User updated successfully"
}
```

---

### 12) Upload User Image (single file)
- **POST** `/user/image`
- **Auth:** No (current route has no auth middleware)
- **Content-Type:** `multipart/form-data`
- **Form field:**
  - `image` (file)

**Notes:**
- Route is configured with PDF file type in the current implementation.

**Success (201):**
```json
{
  "data": { /* uploaded file metadata */ },
  "message": "Ok"
}
```

---

### 13) Upload User Images (multiple)
- **POST** `/user/images`
- **Auth:** No (current route has no auth middleware)
- **Content-Type:** `multipart/form-data`
- **Form field:**
  - `image` (files, max 5)

**Notes:**
- Accepts image file types.

**Success (201):**
```json
{
  "data": [ /* uploaded files metadata */ ],
  "message": "Ok"
}
```

---

## Message

### 14) Send Message
- **POST** `/message/`
- **Auth:** Optional (if `Authorization` header is provided, it is validated as an access token)
- **Content-Type:** `multipart/form-data`

**Form fields:**
- `receiverId` (required, 24-char Mongo ObjectId)
- `senderId` (optional, 24-char Mongo ObjectId)
- `content` (optional, string, 5-5000 chars)
- `image` (optional, image files, up to 5)

**Validation rule:**
- A message cannot be empty: provide `content` and/or at least one image.

**Success (201):**
```json
{
  "data": { /* created message */ },
  "message": "Message created"
}
```

---

### 15) Get All Messages
- **GET** `/message/all-messages`
- **Auth:** Yes (Access token)
- **Query params:**
  - `page` (number, default: `1`)
  - `limit` (number, default: `5`)
  - `type` (enum from `filterTypeEnum`, default: `all`)

**Example:** `/message/all-messages?page=1&limit=10&type=all`

**Success (200):**
```json
{
  "data": { /* paginated/filtered messages */ },
  "message": "Data fetched"
}
```

---

### 16) Delete Message
- **DELETE** `/message/:messageId`
- **Auth:** Yes (Access token)
- **Params:**
  - `messageId` (string, 24 chars Mongo ObjectId)

**Example:** `/message/664f1b2c3d4e5f6789012345`

**Success (200):**
```json
{
  "data": { /* delete result */ },
  "message": "Message deleted"
}
```

---

## Enums / Notes

- The API uses enum values defined in code for fields like `gender`, `role`, `provider`, `logout` action, `email` subject, and message filter `type`.
- Some routes in the current codebase have small implementation inconsistencies (e.g. missing `throw` in a few error checks, and upload auth rules). This document describes the intended API surface based on the existing routes and validators.
