# DevMentor AI Backend

REST API for DevMentor AI, built with Node.js, Express, Mongoose, and JWT authentication.

## Features

- User registration and login
- Google OAuth login
- Student/Mentor role selection for new Google users
- Automatic Google linking for existing email/password accounts
- Access-token authentication
- Refresh-token rotation using an HTTP-only cookie
- Logout and current-user profile endpoints
- Mentor profile management, availability slots, and public mentor discovery
- Student booking, Razorpay order/payment verification, booking status, completion, and cancellation/refund flows
- Request validation and centralized error handling
- MongoDB persistence

## Requirements

- Node.js 20.6 or later (required by the `--env-file` npm scripts)
- MongoDB running locally or a MongoDB connection URI

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env
   ```

   On Windows Command Prompt, use `copy .env.example .env`.

3. Update `.env` with your MongoDB URI and strong random values for:

   - `ACCESS_TOKEN_SECRET`
   - `REFRESH_TOKEN_SECRET`

   For Google login, also configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URI`.
   For booking and payment, also configure `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
   Do not commit real secrets.

4. Start the API:

   ```bash
   npm run dev
   ```

   The server defaults to `http://localhost:5001` when `PORT` is not set.
   The example `.env` and `.env.example` use `PORT=3000`, so use `http://localhost:3000` when copied unchanged.

For a non-watch process, use `npm start`.

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | `development`, `test`, or `production` |
| `PORT` | No | `5001` | API port (valid range: 1-65535) |
| `MONGO_URI` | Yes | - | MongoDB connection URI |
| `ACCESS_TOKEN_SECRET` | Yes | - | Secret used to sign access JWTs |
| `REFRESH_TOKEN_SECRET` | Yes | - | Secret used to sign refresh JWTs |
| `GOOGLE_CLIENT_ID` | Yes | - | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Yes | - | Google OAuth client secret |
| `GOOGLE_CALLBACK_URI` | Yes | - | Google OAuth callback URL |
| `RAZORPAY_KEY_ID` | Yes | - | Razorpay API key ID used to create orders and initialize checkout |
| `RAZORPAY_KEY_SECRET` | Yes | - | Razorpay API key secret used to verify payment signatures and process refunds |

For local development, use this callback unless you intentionally configure another URL:

```text
http://localhost:3000/api/v1/auth/google/callback
```

Add the same URL to the authorized redirect URIs for the OAuth client in Google Cloud Console.

## API

All routes are mounted under `/api/v1`.

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Create an account |
| `POST` | `/auth/login` | No | Log in and receive an access token |
| `POST` | `/auth/refresh` | Refresh cookie | Rotate the refresh session |
| `POST` | `/auth/logout` | No | Clear the refresh session |
| `GET` | `/auth/me` | Bearer access token | Retrieve the current user |
| `GET` | `/auth/google` | No | Start Google OAuth login |
| `GET` | `/auth/google/callback` | No | Google OAuth callback |
| `PATCH` | `/auth/role` | Bearer access token | Select the role for a new Google user |
| `GET` | `/mentor/me` | Bearer mentor access token | Retrieve the mentor profile |
| `PUT` | `/mentor/me` | Bearer mentor access token | Create or update the mentor profile |
| `POST` | `/mentor/me/slots` | Bearer mentor access token | Add a future availability slot |
| `DELETE` | `/mentor/me/slots/:slotId` | Bearer mentor access token | Remove an available slot |
| `GET` | `/mentor` | No | List approved mentors, optionally filtered by skill |
| `GET` | `/mentor/:id` | No | Retrieve an approved mentor by mentor profile ID |
| `POST` | `/bookings` | Bearer student access token | Hold an available mentor slot and create a Razorpay order |
| `POST` | `/bookings/verify` | Bearer student access token | Verify a Razorpay payment signature and confirm the booking |
| `GET` | `/bookings` | Bearer student or mentor access token | List bookings for the authenticated student or mentor |
| `GET` | `/bookings/:id` | Bearer student or mentor access token | Retrieve an owned booking |
| `PATCH` | `/bookings/:id/complete` | Bearer mentor access token | Mark a confirmed booking as completed |
| `PATCH` | `/bookings/:id/cancel` | Bearer student or mentor access token | Cancel a confirmed booking and start its refund |

Start Google login from:

```text
http://localhost:3000/api/v1/auth/google
```

### Google Login and Role Selection

Google OAuth requires a verified Google email.

- A new Google account is created with `roleSelected: false`.
- The frontend should show Student/Mentor role selection after Google callback.
- Send `PATCH /api/v1/auth/role` with a bearer access token and:

  ```json
  {
    "role": "student"
  }
  ```

  `role` must be `student` or `mentor`. Role selection is one-time.
- Existing Google users go directly to the dashboard.
- Existing email/password accounts with the same verified Google email are automatically linked to Google and go directly to the dashboard.
- Existing accounts keep their existing role and `roleSelected: true`.
- Authenticated user responses include `roleSelected`, so the frontend can decide whether to show the role screen.

### Registration and Login Payloads

The API does not include built-in/default login credentials. Create an account through `/auth/register`, then use the same email and password with `/auth/login`.

Register:

```json
{
  "name": "Test",
  "email": "test2@gmail.com",
  "password": "Test@12345",
  "role": "student"
}
```

Login:

```json
{
  "email": "test2@gmail.com",
  "password": "Test@12345"
}
```

Registration passwords must be at least 8 characters, contain at least one letter and one number, and be no more than 72 UTF-8 bytes. The credentials above are development examples; do not use or commit real or production passwords to the README or source control.

### Admin Account

The backend does not create a default admin account and does not provide an admin registration endpoint. An admin account must be created manually in MongoDB or through a one-time local seed script.

For local development only, use this example account:

```text
Email: admin@example.com
Password: Admin@12345
Role: admin
```

The password stored in MongoDB must be a bcrypt hash of `Admin@12345`; never store the plain password. The account must have `role: "admin"` and `roleSelected: true`. Use a one-time local script or MongoDB tooling to create/update the account. Do not use these example credentials in production.

Send authenticated requests with:

```text
Authorization: Bearer <access-token>
```

The refresh token is stored in an HTTP-only `refreshToken` cookie scoped to `/api/v1/auth`.

### Mentor Profile Payload

Use `PUT /api/v1/mentor/me` with a mentor account's access token:

```json
{
  "bio": "Senior engineer with experience mentoring backend developers.",
  "skills": ["Node.js", "MongoDB", "System Design"],
  "price": {
    "amount": 100,
    "currency": "INR"
  }
}
```

`bio` must be 10-500 characters. `skills` must contain at least one non-empty text value and is normalized to lowercase. `price.amount` must be an integer of at least 100. `price.currency` is optional and defaults to `INR`; supported values are `INR` and `USD`.

Use `GET /api/v1/mentor/me` to retrieve the authenticated mentor's profile. Both mentor endpoints require the authenticated user to have the `mentor` role.

### Mentor Slots

Create an availability slot with `POST /api/v1/mentor/me/slots`:

```json
{
  "startAt": "2026-12-29T10:00:00.000Z"
}
```

`startAt` must be a valid ISO 8601 timestamp in the future. Create the mentor profile before adding slots. Remove an available (not booked) slot with:

```text
DELETE /api/v1/mentor/me/slots/<slot-id>
```

### Public Mentor Discovery

List approved mentors:

```text
GET /api/v1/mentor
```

Filter the approved mentor list by skill:

```text
GET /api/v1/mentor?skill=node.js
```

The `skill` query is trimmed and normalized to lowercase. Retrieve one approved mentor by mentor profile ID:

```text
GET /api/v1/mentor/<mentor-profile-id>
```

### Booking and Payment

Students can book a future availability slot from an approved mentor. Booking creation holds the selected slot for 10 minutes and creates a Razorpay order. The student sends a question with the booking request:

```json
{
  "mentorId": "<approved-mentor-profile-id>",
  "slotId": "<mentor-slot-id>",
  "question": "Can you review my Node.js backend architecture?"
}
```

Send the request with a student access token:

```text
POST /api/v1/bookings
```

The response includes the created booking, Razorpay `orderId`, and `keyId`. The frontend uses the order ID and key ID with Razorpay Checkout to collect payment. `question` must contain 1-1000 characters.

After Razorpay Checkout succeeds, verify the payment with the authenticated student:

```json
{
  "razorpay_order_id": "<order-id>",
  "razorpay_payment_id": "<payment-id>",
  "razorpay_signature": "<signature>"
}
```

```text
POST /api/v1/bookings/verify
```

The server verifies the HMAC signature, finds the student's booking by order ID, confirms the held slot, and changes the booking status from `pending` to `confirmed`. If the slot can no longer be confirmed, the status becomes `refund_due`.

Booking statuses are:

- `pending`: order created, payment not yet verified
- `confirmed`: payment verified and mentor slot confirmed
- `refund_due`: payment verified but the held slot could not be confirmed, or cancellation refund is being processed
- `completed`: mentor marked the session as completed after its start time
- `refunded`: cancellation refund completed

List bookings for the authenticated user:

```text
GET /api/v1/bookings
```

Students receive their own bookings. Mentors receive their own mentor bookings, excluding pending bookings. Retrieve one owned booking:

```text
GET /api/v1/bookings/<booking-id>
```

Only the booking student or the booking's mentor can retrieve an owned booking.

A mentor can mark a confirmed booking as completed after the session start time:

```text
PATCH /api/v1/bookings/<booking-id>/complete
```

A student or mentor can cancel a confirmed booking:

```text
PATCH /api/v1/bookings/<booking-id>/cancel
```

Cancellation changes the booking to `refund_due`, starts a Razorpay refund for the original payment, then changes the booking to `refunded` and releases the mentor slot. Students cannot cancel after the session has started.

## Project Structure

```text
src/
  config/      Environment, database, and Passport configuration
  controller/  HTTP request handlers
  dao/         Database access
  middleware/  Authentication, validation, and error handling
  model/       Mongoose models
  routes/      Express routes
  services/    Business and third-party authentication logic
  utils/       Shared helpers
  validator/   Request validators
  app.js       Express application
  server.js    Startup and shutdown handling
```
