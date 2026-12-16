# 05 - Features and Functionality

Every feature below lists the same 13 attributes: **Purpose, Users, Entry, Frontend, Backend, Data, External, Flow, Rules, Failure, Security, Status**, and **Notes** (the name is the heading). Endpoint details are in `09_API_AND_ENDPOINT_DOCUMENTATION.md`; flows are drawn in `13_APPLICATION_FLOWS.md`.

Status words: Implemented, Partial, Broken, Legacy/unused. Nothing in this file is "Planned"; planned items are only in `18_FUTURE_IMPROVEMENTS.md`.

---

## A. Accounts and identity

### F01 Email and password signup
- **Purpose**: create a customer or provider account.
- **Users**: visitors.
- **Entry**: `/signup`.
- **Frontend**: `Auth/SignUp.jsx` (two-step: form, then `EmailVerification`), `useLocations`, `constants/serviceCategories.js`.
- **Backend**: `POST /api/auth/signup` -> `authLimiter`, `signupValidation`, `AuthController.signup`.
- **Data**: `User`; for providers also `ServiceProvider` (linked by `User.providerProfile`).
- **External**: Resend (verification email), admin notification emails.
- **Flow**: validate -> reject duplicate email (409) -> create user with a random 32-byte hex verification token -> create provider profile if provider -> send verification email -> notify admins (non-blocking).
- **Rules**: password 8+ chars with upper, lower, digit, special (server regex); phone required for all; providers also need company name, service type, state, city. State and LGA validated by the schema validators.
- **Failure**: schema validation errors come back as 400 with joined messages; email failure after user creation throws a 500 but the user already exists (a retry then returns 409; the user must use "resend verification").
- **Security**: rate limit 20 failed requests per 5 minutes per IP (`skipSuccessfulRequests`). Passwords hashed with bcryptjs cost 12.
- **Status**: Implemented.
- **Notes**: provider `serviceType` is stored lowercase free text. The frontend picks from `FLAT_SERVICES`, but the backend does not enforce that list.

### F02 Email verification
- **Purpose**: prove email ownership before login.
- **Entry**: link in email to `/verify-email?...`, or step 2 of signup.
- **Frontend**: `Auth/EmailVerification.jsx`, `AuthContext.verifyEmail`, `resendVerification`.
- **Backend**: `POST /api/auth/verify-email/:token`, `POST /api/auth/resend-verification` (`verificationLimiter`, 3 per 5 minutes).
- **Data**: `User.emailVerificationToken`, `isEmailVerified`, `emailVerifiedAt`.
- **External**: Resend.
- **Flow**: look up user by token -> set verified -> clear token -> return JWT and user so the client can sign in at once.
- **Rules**: login is refused (403, `requiresVerification: true`) until verified.
- **Failure**: unknown token returns 400. An already-verified user with a token still gets a fresh JWT ("Email already verified").
- **Security**: token has **no expiry** and is stored in plain text on the user document (see known issues). The `VerificationToken` model (with expiry and attempts) is used for password reset only.
- **Status**: Implemented.

### F03 Login with lockout
- **Purpose**: sign in.
- **Entry**: `/login`.
- **Frontend**: `Auth/Login.jsx`, `AuthContext.login`.
- **Backend**: `POST /api/auth/login` (`loginLimiter` 5 per 5 minutes per IP, `loginValidation`).
- **Data**: `User.loginAttempts`, `lockUntil`, `lastLogin`.
- **Flow**: find user -> if locked return 423 -> compare password -> on failure increment attempts (5th failure locks for 30 minutes) -> on success reset attempts -> require verified email -> issue JWT (7 days by default).
- **Failure**: same 401 message for unknown email and wrong password.
- **Security**: lockout is per account. `User.isActive` is **not checked at login** (known issue).
- **Status**: Implemented, with the `isActive` gap.

### F04 Google sign-in
- **Purpose**: sign up or in with Google.
- **Entry**: `GoogleButton` -> `GET /api/auth/google?accountType=...`.
- **Frontend**: `Auth/GoogleButton.jsx`, `Pages/AuthCallback.jsx`.
- **Backend**: `routes/authRoutes.js` (passes `accountType` as OAuth `state`), `config/passport.js`, `AuthController.googleCallback`.
- **Data**: `User.googleId`, `authProvider`, `profilePicture`; new providers get a bare `ServiceProvider` (`serviceType: 'general'`, company name "<name>'s Business").
- **External**: Google OAuth 2.0.
- **Flow**: match by `googleId`, else by email (links the account and marks the email verified), else create. Redirect to `CLIENT_URL/auth/callback?token=...&accountType=...&needsProfileSetup=...`; the SPA stores the token, calls `refreshUser`, then routes to the dashboard or `/provider/setup`.
- **Rules**: `needsProfileSetup` is true when the provider has no city or state or still has `serviceType === 'general'`.
- **Failure**: any failure redirects to `/login?error=google_failed`.
- **Security**: the JWT travels in the **URL query string** to the SPA. The `state` value is taken from a user-supplied query param (an invalid account type fails the `User` enum and the signup errors out).
- **Status**: Implemented.

### F05 Forgot and reset password
- **Entry**: `/forgot-password`, `/reset-password/:token`.
- **Frontend**: `Auth/ForgotPassword.jsx`, `ResetPassword.jsx`.
- **Backend**: `POST /api/auth/forgot-password`, `POST /api/auth/reset-password/:token`.
- **Data**: `VerificationToken` (`type: 'password_reset'`, 1 hour, TTL index, max 3 attempts flag via `isValid`).
- **External**: Resend.
- **Flow**: always respond with the same message (no email enumeration) -> delete old reset tokens -> create token -> email link -> on reset, hash via the `User` pre-save hook, mark the token used, delete the user's other reset tokens.
- **Rules**: new password only needs 8+ characters on the server (weaker than signup).
- **Security**: a reset does not invalidate existing JWTs (stateless tokens).
- **Status**: Implemented.

### F06 Customer profile
- **Entry**: customer dashboard, Profile tab.
- **Frontend**: `Dashboard.jsx` `CustomerProfileView`.
- **Backend**: `PUT /api/auth/update-profile` (whitelist: `fullName`, `phone`, `state`, `city`).
- **Data**: `User`.
- **Rules**: state must be a valid state; city must be a valid LGA of that state (a city sent without a state is rejected).
- **Status**: Implemented. Profile completion for customers is just 4 fields (name, email, phone, verified).

---

## B. Provider onboarding and moderation

### F07 Provider identity submission
- **Purpose**: collect NIN number, NIN document, selfie, location, tagline.
- **Entry**: `/provider/setup`; "resubmit" button after rejection.
- **Frontend**: `provider/ProviderSetup.jsx`, `ProviderDashboard.jsx` (`handleResubmit`, `ProfileView`).
- **Backend**: `POST /api/provider/setup-profile`, `POST /api/provider/resubmit-verification`, `POST /api/provider/upload-photo`.
- **Data**: `ServiceProvider` (`nin.*`, `selfiePhoto`, `verificationStatus`, `resubmissionCount`, `profileCompletionScore`).
- **External**: Cloudinary (files are uploaded by `ProviderController.uploadToCloudinary` after multer writes them to disk), admin email.
- **Flow**: validate all required fields and the state and LGA pair -> upload both files -> set `verificationStatus: 'submitted'` -> email admins.
- **Rules**: images up to 5 MB; NIN document may also be a PDF; selfie must be an image (enforced by a multer `fileFilter`).
- **Failure**: missing fields return 400 listing them.
- **Security**: NIN and selfie live in Cloudinary and the document URLs are stored on the provider; they are returned to admins only. NIN **number** is stored in plain text.
- **Status**: Implemented. The setup route does not exclude already-approved providers, so an approved provider could in principle resubmit through `setup-profile` (not verified in detail).

### F08 Admin approval and rejection of providers
- **Entry**: Admin Dashboard, Providers tab.
- **Frontend**: `AdminDashboard.jsx` (approve, reject modal, provider detail modal, document links).
- **Backend**: `PATCH /api/admin/providers/:id/approve`, `/reject`.
- **Data**: `ServiceProvider` (`verificationStatus`, `isVisible`, `verifiedAt`, `rejectionReason`, `rejectionDate`).
- **External**: Resend.
- **Flow**: approve sets `approved`, `isVisible: true`, notifies the provider, emails approval, and also emails "subscribe now" if there is no active subscription. Reject stores a reason and emails the provider.
- **Failure**: **in commission mode the approval path still sends the "subscribe" email** (it does not check the mode) - Broken wording, see known issues.
- **Status**: Implemented, with that defect.

### F09 Provider profile editing
- **Frontend**: `ProviderDashboard.jsx` `ProfileView`, `useProviderDashboard.updateProfile`.
- **Backend**: `PUT /api/provider/profile`, `/profile/basic`, `/profile/business`, `/profile/social`, `PATCH /api/provider/availability`.
- **Rules**: field whitelists, not mass assignment.
- **Status**: Implemented. `/profile/social` is wired in the API client; the UI coverage of social links is **(not verified)**.

---

## C. Discovery

### F10 Provider search
- **Entry**: customer dashboard home.
- **Frontend**: `Dashboard.jsx`, `useCustomerDashboard.search/loadMoreResults`, `ProTicketCard`.
- **Backend**: `GET /api/customer/search?category=&state=&city=&page=&limit=`.
- **Data**: `ServiceProvider` (+ `User.fullName`), `Favorite`.
- **Rules**: only `isAvailable`, `isVisible`, `approved`; in subscription mode only `subscription.expiresAt > now`; category is a case-insensitive regex on `serviceType`; location is an exact match against `state`, `serviceArea.state` or `businessAddress.state` (and city equivalents). Sorted by rating, completed jobs, verified date. Page size default 20 (UI asks for 24).
- **Security**: `phone` and `email` are never selected.
- **Notes**: category text is put into a MongoDB `$regex` unescaped (an expensive or malformed pattern from a client is possible; `try/catch` returns 500 "Search failed").
- **Status**: Implemented.

### F11 Provider public profile
- **Frontend**: `Dashboard/ProviderProfileModal.jsx`.
- **Backend**: `GET /api/customer/provider/:id` (rating, 10 latest reviews with first-name-only customers, services, address).
- **Notes**: the endpoint does not check that the provider is approved or visible, so any logged-in user with an id can read a pending provider's public fields (no contact data).
- **Status**: Implemented.

### F12 Favourites
- **Backend**: `POST /api/customer/favorites/:professionalId` (toggle). **Data**: `Favorite` (unique customer and provider pair).
- **Frontend**: heart buttons, "Saved" tab. **Status**: Implemented.

---

## D. Messaging

### F13 Chat with contact protection
- **Purpose**: private chat that cannot be used to bypass the platform.
- **Frontend**: `Dashboard.jsx` `MessagesTab`; `ProviderDashboard.jsx` `MessagesView`. Both also run a small client-side regex check (10+ digit number, email) before sending.
- **Backend**: customer `GET /messages`, `GET /messages/:conversationId`, `POST /messages/:professionalId`; provider `GET /messages`, `POST /messages/:customerId`.
- **Data**: `Conversation.messages[]`.
- **Flow**: filter with `MessageFilter` -> if dirty return 400 with `warning` and `violations` -> find or create the conversation -> push message -> emit socket events.
- **Rules**: new customer-initiated conversations are refused (403) when the provider has no active subscription **and** the platform is in subscription mode. Existing conversations continue.
- **Failure**: the filter is regex based. It blocks any `@word` token (any mention) and many 10 to 11 digit sequences; it can be evaded (spelled-out digits, spacing) - see known issues.
- **Security**: filtering is server-side; the client check is only UX.
- **Status**: Implemented. The provider side has **no** subscription, approval or recipient validation (can message any user id).

### F14 Typing, presence of reading, live delivery
- **Frontend**: `useSocket`, listeners in both message views.
- **Backend**: `socket.js`.
- **Rules**: `messages:read` clears only the reader's own unread flag.
- **Status**: Implemented. Customer dashboard additionally polls every 15 s as a fallback.

### F15 Notifications
- **Frontend**: bell and Alerts tab in both dashboards (`notification:new`).
- **Backend**: `GET /api/customer/notifications`, `PATCH /api/customer/notifications/:id/read`, same pair under `/api/provider`.
- **Data**: `Notification` (kinds: success, action, message, report, info).
- **Status**: Implemented. Notifications are not paginated and there is no "mark all read".

---

## E. Quotes, payments and jobs

### F16 Quote creation, acceptance, rejection
- **Frontend**: provider `QuoteForm`, `ProviderQuoteBubble`; customer `CustomerQuoteBubble`.
- **Backend**: `POST /api/provider/send-quote/:customerId`; `POST /api/customer/accept-quote/:cid/:mid`, `/reject-quote/:cid/:mid`.
- **Data**: `Conversation.messages[].quote`, `bookingStatus`.
- **Flow**: total = workmanship + materials + other costs (must be > 0); status `quote_sent`; accept -> `quote_accepted` message and `bookingStatus: pending_payment`; reject -> `quote_rejected` message and `bookingStatus: cancelled`.
- **Failure/Security**: `rejectQuote` does not check the quote is still `pending` (so a customer can reject a quote that is already accepted or paid and flip the conversation to `cancelled`). `sendQuote` can overwrite `bookingStatus` back to `quote_sent` during a running job. `validUntil` (7 days) is stored but never enforced.
- **Status**: Implemented with those gaps.

### F17 Paystack payment for a job
- **Frontend**: `payment/PaystackPaymentModal.jsx` (mode `job`), itemised invoice block.
- **Backend**: `POST /api/payment/initialize`, `GET /api/payment/verify/:reference`, `POST /api/payment/webhook`.
- **Data**: `Transaction`, `Conversation`, `ServiceProvider.wallet`.
- **External**: Paystack.
- **Flow**: see `13_APPLICATION_FLOWS.md` flow 6. The server fixes the amount, commission, payout and a `PSK-<ts>-<hex>` reference; the browser opens Paystack's inline popup; after the callback the browser asks `verify`; independently Paystack calls the webhook; both go through one atomic `pending -> success` claim.
- **Rules**: commission is computed once at initialize and frozen on the transaction.
- **Failure**: if Paystack reports anything other than success when `verify` runs (for example the customer is still mid-payment), `verify` marks the transaction `failed`; a later genuine success is then ignored by the webhook (only `pending` transactions are fulfilled). See known issues.
- **Security**: amount match check against Paystack's figure in kobo; HMAC-SHA512 on the raw body.
- **Status**: Implemented, with that race.

### F18 Contact unlock
- **Frontend**: `payment/ContactReveal.jsx`.
- **Backend**: `GET /api/customer/messages/:conversationId/contact`, `GET /api/provider/messages/:conversationId/contact` (403 until `contactUnlocked`).
- **Status**: Implemented. Unlock is set in `fulfillPayment` and is never reset.

### F19 Job lifecycle (start, complete, confirm, reject)
- **Frontend**: `MessagesView` (provider buttons), `MyPaidJobsPanel`, `ProviderJobsTab`, customer `MyJobsPanel`, `JobProgressTrail`.
- **Backend**: `POST /api/provider/jobs/:cid/start`, `/complete`; `POST /api/customer/jobs/:cid/confirm-completion`, `/reject-completion`; lists `GET /api/provider/jobs`.
- **Rules**: start only from `active`; complete only from `active` or `in_progress` and only once (until rejected); confirm requires `job.completedAt` set and not yet confirmed.
- **On confirm**: `bookingStatus: completed`, `customerConfirmedAt`, release the held 40%, `completedJobs += 1`, notify the provider.
- **On reject**: back to `in_progress`, `completedAt` cleared, reason posted as a text message.
- **Failure**: there is no timeout or auto-confirm and no escalation path; `disputed` is never set.
- **Status**: Implemented. The customer `GET /api/customer/messages` also serves the customer's jobs view (no dedicated customer jobs endpoint).

### F20 Ratings and reviews
- **Backend**: `POST /api/customer/jobs/:cid/rate` (1 to 5 integer, comment up to 500). **Data**: `Review` (unique per conversation), `ServiceProvider.rating`, `totalReviews`.
- **Rules**: only after `completed`; once per conversation. Running average rounded to 1 decimal.
- **Status**: Implemented. There is no review moderation or edit.

---

## F. Money

### F21 Provider wallet and escrow
- **Data**: `ServiceProvider.wallet` (`balance`, `pendingEarnings`, `totalEarnings`), `Transaction.workmanshipHeld`.
- **Backend**: `GET /api/provider/wallet`, `GET /api/provider/transactions`.
- **Rules**: on payment, `balance += materials + otherCosts + round(0.6 * (workmanship - commission))`, `pendingEarnings += rest`, `totalEarnings += providerPayout`. On confirmation, the held slice moves to `balance`.
- **Frontend**: `ProviderDashboard.jsx` `WalletView`.
- **Status**: Implemented. If a job is never confirmed, the held part is never released.

### F22 Bank details and withdrawals
- **Frontend**: `BankDetailsSection`, `WithdrawalSection`; admin Withdrawals tab.
- **Backend**: provider `GET /banks`, `POST /bank-details`, `POST /withdrawals`, `GET /withdrawals`; admin `GET /withdrawals`, `PATCH /withdrawals/:id/approve` (multipart `receipt`), `/reject`.
- **External**: Paystack bank list (cached 24 h in memory) and account-name resolve; Cloudinary (receipt); Resend.
- **Flow**: provider saves a bank after Paystack resolves the account name -> requests an amount -> the amount is **reserved immediately** (`wallet.balance` decremented atomically) -> admin pays the money **by hand outside the app** -> approves with a receipt (provider notified) or rejects with a reason (balance refunded).
- **Rules**: no minimum amount, no fee, no daily limit in the code.
- **Status**: Implemented. The app never moves money out; this is a manual process.

### F23 Subscription
- **Frontend**: banner and `PaystackPaymentModal` mode `subscription` in `ProviderDashboard.jsx`; admin Subscriptions tab.
- **Backend**: `POST /api/payment/subscription/initialize`; admin `GET /subscriptions`, `/subscriptions/transactions`, `PATCH /providers/:id/subscription` (extend, set date, deactivate).
- **Data**: `ServiceProvider.subscription`, `Transaction` (`type: 'subscription'`).
- **Rules**: 10,000 NGN, 30 days, renewal before expiry extends from the old expiry. Only valid in subscription mode.
- **Status**: Implemented.

### F24 Revenue model switch (super admin)
- **Frontend**: Admin Dashboard "Revenue Model" tab; `usePlatformConfig`.
- **Backend**: `GET/PUT /api/admin/settings` (super admin only), public `GET /api/platform/config`.
- **Data**: `PlatformSettings`.
- **Rules**: mode in {subscription, commission}; percent 0 to 100, rounded to 2 decimals. The commission applies to future payments only (frozen onto each transaction).
- **Status**: Implemented. Subscription fee is not editable. Switching mode does not touch existing subscriptions.

---

## G. Job board

### F25 Customer job postings and provider applications
- **Frontend**: `Dashboard.jsx` `JobPostingForm`, `JobPostingsPanel`, `JobPostingDetail`; `ProviderDashboard.jsx` `JobBoardPanel`.
- **Backend**: customer `POST/GET /job-postings`, `GET /job-postings/:id`, `PATCH /job-postings/:id/close`; provider `GET /job-postings`, `GET /job-postings/applied`, `POST /job-postings/:id/apply`; admin `GET/DELETE /job-postings`.
- **Data**: `JobPosting` (`applicants[]`).
- **Rules**: provider browse and apply are behind `requireActiveSubscription` in subscription mode; apply also requires approved and visible; one application per provider; message up to 500 chars. Browse returns at most 50 open postings, newest first.
- **Flow**: the customer opens the applicant's profile and messages them; quote and payment then use the normal conversation flow. There is no automatic link from a posting to a conversation or job.
- **Status**: Implemented. Admins get an email when a posting is created.

---

## H. Support and public contact

### F26 Two-way support chat
- **Frontend**: `support/SupportChat.jsx` (used in both dashboards); admin Reports tab.
- **Backend**: `GET/POST /api/support/thread`; admin `GET /support/threads`, `GET /support/threads/:id`, `POST /support/threads/:id/reply`, `PATCH /support/threads/:id/resolve`.
- **Data**: `SupportThread`.
- **Status**: Implemented. No live socket push for support; the UI loads on demand **(not verified whether it polls)**.

### F27 Contact form
- **Frontend**: `Pages/Contact.jsx`. **Backend**: `POST /api/contact` (`contactLimiter`, 5 per 15 minutes). **External**: Resend (to admins, reply-to the sender). **Data**: none stored.
- **Status**: Implemented.

---

## I. Administration

### F28 Admin dashboard
- **Entry**: `/admin/login`, `/admin/dashboard`.
- **Tabs** (from `NAV_CONFIG`): Dashboard, Providers, Users, Quotes, Contacts, Activity, Reports, Withdrawals, Subscriptions, Job Postings, Revenue Model (super admin), Admins (super admin), Settings.
- **Backend**: all under `/api/admin`, guarded by `protect` and `authorize('admin')`.
- **Features**: stats with today's revenue, ongoing jobs modal and delete, user activate/deactivate (**not enforced at login**), delete user (no cascade), direct email to a user, CSV exports (customers: super admin only; providers: any admin), paginated and searchable lists.
- **Status**: Implemented. The `Settings` tab content was **(not verified in detail)**.

### F29 Admin account management
- **Backend**: `GET/POST/DELETE /api/admin/admins` (super admin only); `PUT /api/admin/users/:id`, `PUT /api/admin/providers/:id/update` (super admin only).
- **Roles**: `super_admin`, `admin`, `moderator`. In practice only `super_admin` is distinguished by the code; `admin` and `moderator` get identical access. The `permissions` array on `Admin` is **never read**.
- **Status**: Partial (role granularity is not implemented).

---

## J. Platform plumbing

### F30 Transactional and admin emails
- **File**: `backend:services/emailService.js` (about 25 send functions, one shared `emailShell`).
- **Status**: Implemented. If `RESEND_API_KEY` is missing sending fails (the behaviour of `sendEmail` without the key was **(not verified)**).

### F31 Scheduled jobs
- **File**: `backend:services/schedulerService.js`. `*/5 * * * *`: reminder to providers who have not finished verification (1 hour and 24 hours after signup, each sent once, claimed atomically). `0 8 * * *`: subscription expiring, expired, and weekly nag (subscription mode only).
- **Notes**: runs in the web process; a restart at the wrong minute skips a window (the 1 hour window is only 1 hour wide).
- **Status**: Implemented.

### F32 Nigerian locations
- **Backend**: `data/nigeriaLocations.js`, `GET /api/locations/states`, `/states/:state/lgas`, `/all`. **Frontend**: `useLocations`. **Status**: Implemented (37 states, 774 LGAs).

### F33 Marketing site
- **Pages**: Home (Hero, FeaturedCategories, HowItworks, StatsBanner, AboutUs, Faq), About, FAQ, Contact, How it works, Provider guide, Pricing, Privacy, Terms. **Status**: Implemented. The Pricing page text was **(not checked against the live revenue mode)**.

### F34 PWA install and WhatsApp button
- `manifest.webmanifest` + icons; no service worker, so installable only. A floating WhatsApp button (`GlobalWhatsAppButton`, `WhatsAppButton`) is rendered by `App.jsx`. **Status**: Implemented.

---

## Items that exist in code but are not features

| Item | Status |
|---|---|
| `models/Job.js` | Legacy/unused |
| `AuthController.getCurrentUser` | Legacy/unused (no route) |
| `User.refreshToken` field | Legacy/unused |
| `ServiceProvider.verificationDocuments[]`, `serviceArea.radius`, `teamSize` | stored, partly unused by logic **(not verified for every field)** |
| `Admin.permissions[]` | Legacy/unused |
| `bookingStatus: 'disputed'` | defined, never set |
| `Conversation.messages[].booking`, `payment` sub-objects and message types `payment_requested` | `payment` is written; `booking` and `payment_requested` are not written by any code found |
| `components/Dashboard/ComingSoon.jsx` (imported in `App.jsx`, its `/` route is commented out) | Legacy/unused |
| `provider.responseRate` read in `getDashboard` | field does not exist in the schema, always 0 |

Total counted features: 34 (F01 to F34).
