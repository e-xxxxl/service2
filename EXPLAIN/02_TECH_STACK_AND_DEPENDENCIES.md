# 02 - Tech Stack and Dependencies

Versions below are the ranges in each `package.json`. Installed exact versions are in the lock files.

## Frontend (`frontend:package.json`, `"type": "module"`)

| Package | Range | Role | Where used |
|---|---|---|---|
| react, react-dom | ^19.2.7 | UI | everywhere |
| react-router-dom | ^7.18.1 | routing | `App.jsx`, guards, pages |
| socket.io-client | ^4.8.3 | real-time | `hooks/useSocket.js` |
| tailwindcss, @tailwindcss/vite | ^4.3.2 | styling (no `tailwind.config.js`, Tailwind 4 plugin) | `index.css`, class names |
| lucide-react | ^1.24.0 | icons | all components |
| vite | ^8.1.1 | dev server and bundler | `vite.config.js` |
| @vitejs/plugin-react | ^6.0.3 | JSX transform | `vite.config.js` |
| eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals | see file | linting | `eslint.config.js` |
| @types/react, @types/react-dom | ^19 | editor types only (the project is JavaScript, not TypeScript) | none |

Scripts: `npm run dev` (Vite on port 5173), `npm run build` (output `dist/`), `npm run lint`, `npm run preview`.

Loaded at runtime from CDNs (not npm): Google Fonts (Inter, Space Grotesk, IBM Plex Mono) via `index.html`; Paystack inline script `https://js.paystack.co/v1/inline.js` injected by `PaystackPaymentModal.jsx`; a Google Analytics `gtag` snippet in `index.html`.

There is **no** state library (no Redux, Zustand, React Query), **no** form library, **no** TypeScript, **no** test runner, **no** HTTP library (plain `fetch`).

## Backend (`backend:package.json`, CommonJS, `npm start` = `node index.js`)

| Package | Range | Role | Where used |
|---|---|---|---|
| express | ^5.2.1 | HTTP server | `index.js`, routes |
| mongoose | ^9.7.4 | MongoDB ODM | `models/*`, `config/database.js` |
| socket.io | ^4.8.3 | real-time | `socket.js` |
| jsonwebtoken | ^9.0.3 | JWT sign and verify | `config/jwt.js` |
| bcryptjs | ^3.0.3 | password hashing (cost 12) | `models/User.js`, `models/Admin.js` |
| helmet | ^8.2.0 | security headers | `index.js` |
| cors | ^2.8.6 | CORS | `index.js` |
| express-rate-limit | ^8.5.2 | rate limiting | `middleware/rateLimiter.js` |
| express-validator | ^7.3.2 | signup and login validation | `middleware/validate.js` |
| multer | ^2.2.0 | multipart uploads (disk storage, 5 MB limit) | `routes/providerRoutes.js`, `routes/adminRoutes.js` |
| cloudinary | ^2.10.0 | file storage | `config/cloudinary.js` |
| resend | ^6.17.2 | transactional email | `services/emailService.js` |
| node-cron | ^4.6.0 | scheduled jobs | `services/schedulerService.js` |
| passport, passport-google-oauth20 | ^0.7.0, ^2.0.0 | Google sign-in | `config/passport.js` |
| dotenv | ^17.4.2 | env loading | `index.js` |
| morgan | ^1.11.0 | request logging, only when `NODE_ENV === 'development'` | `index.js` |

**Declared but not used by any source file** (found by searching the code; safe candidates for removal but do not remove without checking):

- `bcrypt` (the code uses `bcryptjs`)
- `cookie-parser` (no `cookieParser` call exists)
- `crypto` (the npm package of that name; the code `require('crypto')` resolves to Node's built-in module)

Paystack is called with Node's built-in `fetch` (Node 18 or newer is required), not an SDK. There is no `engines` field, so the required Node version is not pinned. **(inferred)**: Render's default Node version is being relied on.

## Data and hosting

| Concern | Technology |
|---|---|
| Database | MongoDB Atlas (one production database) |
| Frontend host | Vercel (`vercel.json`: SPA rewrite to `/`, `Cache-Control: public, max-age=0, must-revalidate` on everything) |
| Backend host | Render (single web service; `trust proxy` is set to 1 hop) |
| Files | Cloudinary folders `nin-documents`, `selfies`, `withdrawal-receipts` and others created in `ProviderController.uploadToCloudinary` calls |
| Email | Resend |
| Payments | Paystack (test keys currently, per `CLAUDE.md`) |
| Social login | Google OAuth 2.0 |

## Language and style facts that matter when editing

- Backend controllers are classes with `static async` methods, exported as a class. Routes call `Controller.method`.
- Every JSON response uses `{ success: boolean, message?: string, data?: any }`. A few auth responses put `token` and `user` at the top level instead of under `data`.
- Frontend components are function components with hooks. The three big dashboards define many components in one file.
- Frontend calls the API by two different methods: the small wrappers in `services/api.js` and `services/providerApi.js`, and **raw `fetch` calls inside components** (most of the dashboard code). Both are in use.
- No linter or formatter is configured for the backend. The frontend has ESLint with about 30 pre-existing errors (mostly `react-hooks/set-state-in-effect`, empty blocks, use-before-declare). Do not treat those as regressions.
