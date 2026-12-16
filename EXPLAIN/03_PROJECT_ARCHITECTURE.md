# 03 - Project Architecture

See `DIAGRAMS/SYSTEM_ARCHITECTURE.md` for the drawn versions of everything below.

## Shape of the system

```
Browser (React SPA on Vercel)
   |  HTTPS JSON (fetch)  ------------------------------>  Express API on Render  --> MongoDB Atlas
   |  WebSocket (socket.io-client, JWT in handshake) --->  Socket.io (same HTTP server)
   |  Paystack inline script (card or bank UI)  -------->  Paystack
   |
Paystack ---- POST /api/payment/webhook (HMAC signed) --> Express
Express ----> Resend (email), Cloudinary (files), Paystack REST (init, verify, banks, resolve)
Google ----- OAuth redirect --> /api/auth/google/callback --> redirect to SPA /auth/callback?token=...
node-cron (inside the Express process) --> reminder emails
```

It is a classic single-service monolith API plus a static SPA. There is no queue, no cache server, no worker process, no separate socket service. Everything runs in one Node process on Render.

## Frontend architecture

- Entry: `main.jsx` mounts `<BrowserRouter><App/></BrowserRouter>` in StrictMode.
- `App.jsx` defines routes. Admin routes sit **outside** `AuthProvider`; everything else is inside it (a nested `<Routes>` under `/*`).
- Auth state for normal users: `context/AuthContext.jsx` (`user`, `login`, `signup`, `logout`, `refreshUser`...). Token in `localStorage.authToken`. Route guards (`ProtectedRoute`, `PublicRoute`) **decode the JWT client-side** to read `accountType` and `exp`; they do not call the server.
- Admin auth is separate and has no context: `AdminLogin.jsx` stores `adminAuthToken`; `AdminProtectedRoute` and `AdminDashboard` decode it directly.
- Data fetching: no shared data layer. Dashboards use custom hooks (`useCustomerDashboard` polls every 15 s, `useProviderDashboard` loads once and on demand) plus many inline `fetch` calls.
- Real-time: `useSocket()` opens one socket per mounted customer or provider dashboard. Components subscribe to events themselves.
- Styling: Tailwind utility classes, many hard-coded hex colours. Design tokens exist in `index.css` (`:root` variables) but most components still use literal hex values.

## Backend architecture

Layers, from request to database:

```
index.js (helmet, cors, raw webhook route, json parser, routes, 404, error handler)
  -> routes/*.js            (URL to controller method, per-route middleware)
  -> middleware/*.js        (protect, authorize, validators, rate limiters, subscription gate)
  -> controllers/*.js       (all business logic lives here, class with static async methods)
  -> services/*.js          (email, notifications, Paystack REST, platform settings, schedulers)
  -> models/*.js            (Mongoose schemas)
  -> MongoDB
socket.js hangs off the same http.Server and shares the User model for handshake auth.
```

There is **no service layer for most domain logic**: controllers talk to models directly. The services folder holds cross-cutting helpers only.

## The four conventions that hold the backend together

1. **Single message writer.** Only REST controllers create messages. Sockets are broadcast-only (`socket.js` has no message-create handler). After saving, controllers call `emitNewMessage()`.
2. **Single notification writer.** All in-app notifications go through `notifyUser()` in `services/notificationService.js` (persist, then push `notification:new`). Do not call `Notification.create` directly.
3. **Single location source.** `data/nigeriaLocations.js` holds 37 states (36 states plus FCT) and 774 LGAs. It validates data on write, is served by `/api/locations/*`, and is cached by the frontend.
4. **Idempotent money.** Payment fulfilment, escrow release and withdrawal reservation use atomic `findOneAndUpdate` with a pre-state filter (`status: 'pending'`, `workmanshipHeldReleasedAt: null`, `wallet.balance >= amount`). That, not application logic, is what prevents double credit.

## The "job inside a conversation" decision

There is a `Job` model file, but **nothing imports it** (see `17_KNOWN_ISSUES_AND_LIMITATIONS.md`). The real job is the pair of fields on `Conversation`:

```
Conversation {
  customer: User, professional: ServiceProvider,
  messages: [ ... quote, payment, job_started, job_completed ... ],
  bookingStatus: none | quote_sent | quote_accepted | pending_payment | active | in_progress | completed | cancelled | disputed,
  contactUnlocked: Boolean,
  job: { deadline, startedAt, completedAt, customerConfirmedAt }
}
```

Consequence: there is one job slot per customer and provider pair. A second job between the same two people reuses the same document and the same `job` object. This is a real design limit, recorded in the known-issues document.

State machine (`bookingStatus`):

```
none -> quote_sent -> pending_payment -> active -> in_progress -> completed
            |              (accept)      (paid)   (provider     (customer
            v                                      starts)       confirms)
        cancelled (customer rejects quote)
in_progress <- (customer rejects the "completed" claim; job.completedAt cleared)
```

The "provider marked complete, awaiting customer" state is **not** a `bookingStatus` value. It is `bookingStatus` still `active` or `in_progress` with `job.completedAt` set and `job.customerConfirmedAt` unset. `disputed` is defined in the enum but nothing sets it.

## Real-time architecture

- Handshake: `io(SOCKET_URL, { auth: { token } })`. The server verifies the JWT and loads the `User`. **Admin tokens cannot connect** (the lookup is on `User` only).
- Rooms: `user:<userId>` (everyone joins their own), `role:<accountType>`, `conversation:<conversationId>` (joined on the client's `join:conversation`).
- Server to client events: `message:received`, `message:notification`, `notification:new`, `typing:start`, `typing:stop`, `messages:read`.
- Client to server events: `join:conversation`, `leave:conversation`, `typing:start`, `typing:stop`, `messages:read`.
- Important: `join:conversation` does **not** check that the user belongs to the conversation (see known issues).

## Revenue-model architecture

`PlatformSettings` (one document) -> `services/platformSettings.js` (15 s in-process cache, cleared on update) -> consumers:

| Consumer | Behaviour |
|---|---|
| `middleware/requireSubscription.js` | blocks job-board browse and apply only in subscription mode |
| `customerController.searchProfessionals` | filters by `subscription.expiresAt > now` only in subscription mode |
| `customerController.sendMessage` | blocks new conversations to unsubscribed providers only in subscription mode |
| `paymentController.initialize` | computes `platformCommission` with `commissionFor()` (0 in subscription mode) |
| `paymentController.initializeSubscription` | refuses (400) in commission mode |
| `providerController.getDashboard` | returns `subscription.required`, `subscription.isActive` (always true in commission mode) and `platform` |
| `schedulerService.runSubscriptionReminderTick` | does nothing in commission mode |
| Frontend `usePlatformConfig` | labels, quote preview, invoice rows |

Note: the 15 s cache is per process. Render runs one instance, so changes are effectively immediate.

## Cross-cutting behaviours worth knowing

- `protect` writes to the database on **every authenticated request**: it saves `user.lastLogin` and updates the provider's `lastActive`. This is intentional for "last active" but is write-heavy.
- `authorize(...roles)` lets **any admin** through any role-restricted route. Admin tokens passing `/api/provider/*` is by design.
- Rate limiters key on `req.ip`; `trust proxy` is set to 1 so the real client IP is used behind Render.
- CORS allows `CLIENT_URL` (both `www` and non-`www`) plus `localhost:3000`, `localhost:5173`, `127.0.0.1:5173`, and requests with no Origin header.
- The Paystack webhook is mounted **before** `express.json()` using `express.raw()` so the HMAC is computed on the exact bytes.
