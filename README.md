# Sara7a API

A REST API for a messaging app built with **Express 5**, **MongoDB (Mongoose)** and **Redis**. It handles users and messages, with JWT authentication, email OTP confirmation, Google sign-in and image uploads.

## Features

- Email/password sign-up with OTP email confirmation
- Login with access + refresh JWTs (rotatable, revocable via Redis)
- Google ID-token login
- Role-based access (user / admin)
- Encrypted phone numbers (AES)
- Password hashing (bcrypt)
- User profile management and image uploads (validated by real file content)
- Messaging with optional image attachments, filtering and pagination
- Request validation with Zod, centralized error handling, Helmet, CORS and rate limiting
- OTP email template via Nodemailer (Gmail)

## Tech stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js (ESM) |
| Framework | Express 5 |
| Database | MongoDB + Mongoose |
| Cache / tokens | Redis (`redis` client) |
| Auth | `jsonwebtoken`, `bcrypt`, `argon2` |
| Validation | Zod |
| Uploads | Multer + `file-type` |
| Email | Nodemailer (Gmail) |
| Security | Helmet, CORS, `express-rate-limit` |

## Requirements

- Node.js 20+
- MongoDB running and reachable
- Redis running and reachable
- A Gmail account with an app password (used to send OTP emails; the SMTP connection is verified at startup)

## Getting started

```bash
# 1. install dependencies
npm install

# 2. create your environment file
cp .env.example .env.development
# fill in the values (see the table below)

# 3. make sure MongoDB and Redis are running

# 4. start in watch mode
npm run start:dev
```

The server listens on `PORT` (see your env file).

### Scripts

| Script | Description |
| --- | --- |
| `npm run start:dev` | Runs `src/main.js` with `NODE_ENV=development` and `node --watch` |
| `npm run start:prod` | Runs `src/main.js` with `NODE_ENV=production` |

The app loads `.env.<NODE_ENV>`; for development that is `.env.development`.

## Environment variables

| Variable | Description |
| --- | --- |
| `PORT` | HTTP port the server listens on |
| `MONGO_URI` | MongoDB connection string, e.g. `mongodb://localhost:27017/sara7a` |
| `SALT` | bcrypt cost factor (e.g. `10`) |
| `ENC_KEY` | Hex key used to encrypt phone numbers |
| `ENC_IV_LENGTH` | IV length in bytes for the chosen cipher |
| `ENC_ALGO` | Cipher algorithm, e.g. `aes-256-gcm` |
| `JWT_USER_ACCESS_SECRETKEY` | Secret for user access tokens |
| `JWT_USER_REFRESH_SECRETKEY` | Secret for user refresh tokens |
| `JWT_ADMIN_ACCESS_SECRETKEY` | Secret for admin access tokens |
| `JWT_ADMIN_REFRESH_SECRETKEY` | Secret for admin refresh tokens |
| `JWT_ACCESS_EXPTIME` | Access token lifetime in seconds |
| `JWT_REFRESH_EXPTIME` | Refresh token lifetime (e.g. `7d`) |
| `EMAIL_ADDRESS` | Gmail address used to send OTP emails |
| `EMAIL_PASSWORD` | Gmail app password |
| `ORIGINS` | Comma-separated list of allowed CORS origins |

## Project structure

```
src/
├── main.js                  # app bootstrap: middleware, routes, 404/error handling
├── config/                  # .env loading and typed config exports
├── common/
│   ├── enums/               # gender, role, provider, token type, filter type, ...
│   ├── events/              # in-process email event emitter
│   ├── exceptions/          # error helpers (BadRequest, Unauthorized, ...)
│   ├── middleware/          # auth, role check, validation, multer, error handler
│   ├── security/            # hashing, AES encryption, JWT create/verify
│   ├── service/             # Redis cache helpers, mailer, Redis key builders
│   ├── Templates/           # HTML email templates (OTP)
│   └── utils/               # response helper, reusable Zod fields
├── database/
│   ├── models/              # User, Message schemas
│   ├── repo/                # generic repository + model-specific repos
│   ├── connection.js        # Mongo / Redis / mailer startup checks
│   └── redis.connection.js
└── modules/
    ├── auth/                # signup, login, OTP, Google login, tokens, logout
    ├── user/                # profiles, update, image uploads
    └── message/             # create, list, delete messages
```

Uploaded files are written to `./uploads/<storage>` at runtime.

## API

Requests and responses use JSON; protected routes expect:

```http
Authorization: Bearer <access-token>
```

Responses generally look like:

```json
{ "data": {}, "message": "..." }
```

The full endpoint reference (auth, user, message) with request bodies and examples lives in [API.md](API.md). Highlights:

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/signup` | Create a user and send an OTP email |
| POST | `/auth/confirm-email` | Confirm the email with the OTP |
| POST | `/auth/login` | Get access + refresh tokens |
| POST | `/auth/loginWithGmail` | Sign in with a Google ID token |
| GET | `/auth/rotate-token` | Exchange a refresh token for new tokens |
| POST | `/auth/logout` | Revoke the current device or all devices |
| GET | `/user/profile` | Current user's profile |
| GET | `/user/user-profile/:userId` | Public profile by ID |
| PUT | `/user/update` | Update the current user |
| POST | `/user/image`, `/user/images` | Upload one or many images |
| POST | `/message` | Send a message (text and/or images) |
| GET | `/message/all-messages` | List messages (filter + paginate) |
| DELETE | `/message/:messageId` | Delete a message |

## License

ISC
