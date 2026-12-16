# 00 - START HERE

Project: **9jaTradiesPages** - a Nigerian marketplace that connects customers with verified tradespeople and service providers (electricians, plumbers, tailors, caterers and so on).

This `EXPLAIN` folder is the technical handover for the whole project. It was written by reading the actual source code of both repositories. Where a statement is an inference rather than something the code proves, it is marked **(inferred)**. Where something could not be verified, it is marked **(not verified)**.

## The two repositories

| Part | Location on this machine | Stack | Deployed on |
|---|---|---|---|
| Frontend (this repo, holds this folder) | `C:\Users\HP\Desktop\Services\serviceprovider` | React 19, Vite 8, Tailwind 4, React Router 7 | Vercel |
| Backend | `C:\Users\HP\Desktop\Services\server` | Node, Express 5, Mongoose 9, Socket.io 4 | Render, `https://service-server-e64r.onrender.com/api` |

They are **separate git repositories**. There is no monorepo tooling. Paths in these docs are written as `frontend:src/...` and `backend:controllers/...` to make the repository obvious.

## The most important facts (read these first)

1. **The database is production data.** There is exactly one MongoDB Atlas database. No dev or test database exists. Never run destructive scripts against it without a disposable-account plan (see `16_MAINTENANCE_AND_MODIFICATION_GUIDE.md`, section "Testing safely").
2. **Money is real-shaped.** Payments go through Paystack. The code handles payments, a provider wallet, an escrow-style 60/40 split of workmanship, and manual bank withdrawals. A bug in these paths loses or double-credits money. Read `13_APPLICATION_FLOWS.md` flows 6 to 10 before touching them.
3. **Contact details are deliberately hidden** until a job is paid for. Chat messages are filtered for phone numbers and emails. Search and profile endpoints strip `phone` and `email`. Do not "helpfully" add those fields back.
4. **Jobs are not a collection.** A "job" lives inside a `Conversation` document (`bookingStatus` plus a `job` sub-object). One conversation exists per customer and provider pair. See `03_PROJECT_ARCHITECTURE.md` and `17_KNOWN_ISSUES_AND_LIMITATIONS.md` (this has consequences).
5. **How the platform earns money is a runtime switch.** A super admin chooses `subscription` (providers pay 10,000 NGN per 30 days) or `commission` (a percentage of the workmanship part of each paid job). It is stored in the `PlatformSettings` collection. Many behaviours branch on it.
6. **Two token types.** Normal users use `localStorage.authToken`. Admins use `localStorage.adminAuthToken` and log in through a separate endpoint and a separate collection (`Admin`).
7. **There are no automated tests** in either repo. Verification is manual or via throwaway scripts.

## Reading order

| If you want to... | Read |
|---|---|
| Understand what the product is | `01_PROJECT_OVERVIEW.md` |
| See every technology and package | `02_TECH_STACK_AND_DEPENDENCIES.md` |
| Understand how the pieces fit | `03_PROJECT_ARCHITECTURE.md` and `DIAGRAMS/` |
| Find a file | `04_FOLDER_AND_FILE_STRUCTURE.md` |
| Know what features exist and their status | `05_FEATURES_AND_FUNCTIONALITY.md` |
| Work on the UI | `06_FRONTEND_DOCUMENTATION.md` |
| Work on the API | `07_BACKEND_DOCUMENTATION.md`, `09_API_AND_ENDPOINT_DOCUMENTATION.md` |
| Change a database model | `08_DATABASE_AND_DATA_MODELS.md` |
| Touch login or permissions | `10_AUTHENTICATION_AND_AUTHORIZATION.md` |
| Touch Paystack, Resend, Cloudinary, Google | `11_THIRD_PARTY_INTEGRATIONS.md` |
| Set up or deploy | `12_ENVIRONMENT_VARIABLES_AND_CONFIGURATION.md`, `15_DEPLOYMENT_AND_PRODUCTION.md` |
| Trace a user journey | `13_APPLICATION_FLOWS.md` |
| Debug | `14_ERROR_HANDLING_AND_DEBUGGING.md` |
| Add or change something safely | `16_MAINTENANCE_AND_MODIFICATION_GUIDE.md` |
| Know what is broken or risky | `17_KNOWN_ISSUES_AND_LIMITATIONS.md` |
| Plan next work | `18_FUTURE_IMPROVEMENTS.md` |
| Decode a term | `19_GLOSSARY.md` |
| Brief another AI | `AI_CONTEXT/` |

## Status vocabulary used throughout

- **Implemented**: the code exists and, as far as the code shows, works end to end.
- **Partial**: some of it exists, with a named gap.
- **Planned**: not in the code. Only listed in `18_FUTURE_IMPROVEMENTS.md`, never in feature lists as if it exists.
- **Broken**: the code exists but a defect in it was found by reading.
- **Legacy / unused**: code that nothing calls.

## What these docs do not contain

No secret values. Environment variables are listed by **name only**. Live keys exist in `server/.env` and `serviceprovider/.env.local` on this machine and must stay there.
