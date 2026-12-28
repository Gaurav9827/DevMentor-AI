# DevMentor AI Backend

REST API for DevMentor AI, built with Node.js, Express, Mongoose, and JWT authentication.

## Features

- User registration and login
- Google OAuth login
- Access-token authentication
- Refresh-token rotation using an HTTP-only cookie
- Logout and current-user profile endpoints
- Mentor profile management, availability slots, and public mentor discovery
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
| `GET` | `/mentor/me` | Bearer mentor access token | Retrieve the mentor profile |
| `PUT` | `/mentor/me` | Bearer mentor access token | Create or update the mentor profile |
| `POST` | `/mentor/me/slots` | Bearer mentor access token | Add a future availability slot |
| `DELETE` | `/mentor/me/slots/:slotId` | Bearer mentor access token | Remove an available slot |
| `GET` | `/mentor` | No | List approved mentors, optionally filtered by skill |
| `GET` | `/mentor/:id` | No | Retrieve an approved mentor by mentor profile ID |

Start Google login from:

```text
http://localhost:3000/api/v1/auth/google
```

### Registration and Login Payloads

The API does not include built-in/default login credentials. Create an account through `/auth/register`, then use the same email and password with `/auth/login`.

Register:

```json
{
  "name": "Test",
  "email": "test2@gmail.com",
  "password": "Test@12345"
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
