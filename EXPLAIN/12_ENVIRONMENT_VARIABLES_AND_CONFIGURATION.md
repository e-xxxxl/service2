# 12 - Environment Variables and Configuration

Names only. Values live in `server/.env` and `serviceprovider/.env.local` and must never be copied into docs or git.

## Backend (`server/.env`, template `server/.env.example`)

| Variable | Used by | Required | Notes |
|---|---|---|---|
| `PORT` | `index.js` | no (default 5000) | Render injects it |
| `NODE_ENV` | `index.js`, error responses | no | `development` enables morgan logs and error details in some 500s |
| `CLIENT_URL` | CORS, email links, Paystack callback URLs, OAuth redirects | yes | Both `www` and bare variants are allowed automatically |
| `MONGODB_URI` | `config/database.js` | yes | Process exits if the connection fails |
| `JWT_SECRET` | `config/jwt.js` | yes | Server throws at boot if missing |
| `JWT_EXPIRE` | `config/jwt.js` | no (default `7d`) | |
| `BCRYPT_SALT_ROUNDS`, `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX` | listed in `.env.example` | no | **No code reads them**: salt rounds are hardcoded to 12, limiter windows are hardcoded in `middleware/rateLimiter.js` |
| `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_FROM_NAME`, `EMAIL_LOGO_URL` | `services/emailService.js` | for email | |
| `ADMIN_EMAIL` | `providerController.requestWithdrawal` | no (falls back to the admin address in code) | |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | `config/passport.js` | for Google login | Callback default is `http://localhost:5000/api/auth/google/callback` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | `config/cloudinary.js` | for uploads | |
| `PAYSTACK_SECRET_KEY` | `services/paystackService.js`, webhook HMAC | yes for payments | Throws when used without it |
| `PAYSTACK_PUBLIC_KEY` | listed in `.env.example` | no | Backend does not read it; the frontend has its own copy |
| `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, `ADMIN_SEED_NAME` | `scripts/createAdmin.js` only | one-off | Not read at runtime |

(The "no code reads them" rows were checked by searching `process.env` usage; re-check before deleting any.)

## Frontend (`serviceprovider/.env.local`, template `.env.example`)

| Variable | Used by | Notes |
|---|---|---|
| `VITE_API_URL` | every fetch call and the socket URL (the `/api` suffix is stripped for sockets) | Default is the Render URL, so an unset value silently targets production |
| `VITE_PAYSTACK_PUBLIC_KEY` | `PaystackPaymentModal.jsx` | Public key only |

Vite only exposes variables prefixed `VITE_`. They are baked in at build time, so changing them on Vercel needs a rebuild.

## Configuration that is not an env var

| Setting | Location |
|---|---|
| Revenue mode and commission percent | `PlatformSettings` document, editable by a super admin |
| Subscription fee 10000 and duration 30 days | `services/platformSettings.js`, `paymentController.js` constants |
| Escrow release rate 0.6 | `paymentController.js` (`WORKMANSHIP_IMMEDIATE_RELEASE_RATE`) |
| Upload limit 5 MB | `routes/providerRoutes.js`, `routes/adminRoutes.js` |
| Rate limits | `middleware/rateLimiter.js` |
| Allowed local dev origins | `config/corsOrigins.js` |
| Cron schedules | `services/schedulerService.js` |
| Vercel rewrite and cache header | `vercel.json` |
