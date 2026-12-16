# 17 - Known Issues and Limitations

Every item below was found by reading the code. None were fixed (this task is documentation only). "Confirmed" means the code path was read; nothing here was reproduced against a running server unless stated. Severity is a judgment: **High** = money or access control, **Medium** = wrong behaviour, **Low** = cleanup.

## High

| # | Issue | Where | Effect |
|---|---|---|---|
| H1 | `join:conversation` does not check membership | `backend:socket.js` | Any logged-in user who knows a conversation id can join its room and receive its live messages. `messages:read` likewise updates any conversation id. |
| H2 | `verify` marks a transaction `failed` whenever Paystack's status is not `success` | `paymentController.verify` | If the browser calls verify while the customer is still paying (status pending, abandoned, ongoing), the transaction is set `failed`. A later real success is ignored by the webhook (it only fulfils `pending`). Customer is charged, job never activates. |
| H3 | `rejectQuote` has no status check | `customerController.rejectQuote` | A customer can reject an already accepted or paid quote and set the conversation to `cancelled` mid-job. |
| H4 | `sendQuote` and provider `sendMessage` do no validation of the customer id, provider approval or subscription | `providerController` | An unapproved or unsubscribed provider can message or quote any user id. `sendQuote` also overwrites `bookingStatus` to `quote_sent` even during an active job. |
| H5 | `User.isActive` is never enforced for users | `authController.login`, `middleware/auth.js` | Admin "deactivate user" does not stop login or API use. Only `Admin.isActive` is checked. |
| H6 | One job slot per customer and provider pair | `Conversation` design | A second job between the same two people reuses `job` and `bookingStatus`. Escrow release finds a transaction by conversation id, not by job. |
| H7 | No timeout or dispute path after "mark complete" | job flow | If the customer never answers, the provider's 40% workmanship stays in `pendingEarnings` forever. `disputed` exists in the enum and is never set. |
| H8 | Verification emails and password-reset-less JWTs | auth | Email verification token has no expiry and is stored in plain text. A password reset does not invalidate existing JWTs. The Google callback puts the JWT in a URL query string. |
| H9 | Two pending transactions for the same quote can both succeed | `paymentController.initialize` | No guard against multiple open transactions per accepted quote; each success would credit the wallet. Low probability, high impact. |

## Medium

- **M1** `approveProvider` sends the "subscribe now" email even in commission mode (`adminController.approveProvider`; hardcoded fee 10000).
- **M2** `deleteUser` deletes the `User` and `ServiceProvider` only; conversations, transactions, withdrawals, reviews stay orphaned. It does not check wallet balance.
- **M3** `getProviderProfile` does not check the provider is approved or visible.
- **M4** Search `category` is used as an unescaped regex.
- **M5** `protect` saves the user on every request (write amplification, runs validators).
- **M6** Quote `validUntil` is never enforced; quotes never expire.
- **M7** Admin roles `admin` and `moderator` are identical; `Admin.permissions` is unused.
- **M8** Admin tokens cannot open a socket connection.
- **M9** Contact filter is regex based and evadable; it also blocks any `@word` and many legitimate numbers (for example prices written as 10 to 11 digits).
- **M10** `getDashboard` reads `provider.responseRate`, which is not a schema field (always 0).
- **M11** ServiceProvider `pre('save')` hook declares `next` but never calls it (the call is commented out). It works only because Mongoose 9 treats a returned hook as complete. **(inferred, not tested)**
- **M12** `GET /api/customer/messages` doubles as the customer's jobs list; there is no dedicated endpoint.

## Low and housekeeping

- Unused: `models/Job.js`, `AuthController.getCurrentUser`, `User.refreshToken`, npm packages `bcrypt`, `cookie-parser`, `crypto`, `frontend:ComingSoon.jsx`, empty `App.css`, empty `eslint_admin_out.txt`, stock `README.md`.
- Admin email addresses are hardcoded in `schedulerService.ADMIN_EMAILS`; withdrawal alerts use `ADMIN_EMAIL` instead.
- `SUBSCRIPTION_FEE` (10000) is a code constant.
- No tests, no CI, no pinned Node version, no staging database.
- About 30 baseline ESLint errors on the frontend; the main bundle exceeds 500 kB (Vite warning on build).
- Frontend API calling is inconsistent (wrappers plus raw `fetch` with the API URL repeated in many components). A 401 clears the token but does not redirect.
- `CLAUDE.md` still lists Phase 3 items as "not yet started" although they are implemented. Treat these EXPLAIN docs as newer.
- Withdrawals are manual bank transfers; the app cannot confirm a transfer happened.

## Not verified

Admin "Settings" tab contents, `Pricing.jsx` wording versus the live revenue mode, whether support chat polls, the missing-`RESEND_API_KEY` behaviour, and the full text of `emailService` templates.
