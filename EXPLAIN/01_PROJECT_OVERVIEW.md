# 01 - Project Overview

## What it is

9jaTradiesPages is a two-sided marketplace for Nigeria. **Customers** search for a verified provider, chat, receive a written quote, pay inside the platform, and confirm when the work is done. **Providers** (tradespeople and service businesses) register, submit identity documents for review, get approved by an admin, quote jobs, get paid into an in-app wallet, and withdraw to a bank account.

## Who uses it

| Role | How they sign in | Where they land | Notes |
|---|---|---|---|
| Customer | `/login` (email and password, or Google) | `/dashboard` | Collection `User`, `accountType: 'customer'` |
| Provider | `/login` or Google | `/provider-dashboard` (and `/provider/setup` first time) | Collection `User` with `accountType: 'provider'`, plus a linked `ServiceProvider` document |
| Admin / moderator | `/admin/login` | `/admin/dashboard` | Separate collection `Admin`. Roles: `super_admin`, `admin`, `moderator` |
| Visitor | none | Marketing pages | Home, About, FAQ, Contact, How it works, Provider guide, Pricing, Privacy, Terms |

## The core business loop

1. A provider signs up and later uploads NIN number, NIN document and a selfie (`/provider/setup`).
2. An admin approves them. Only approved providers appear in search (and, in subscription mode, only while subscribed).
3. A customer searches by category, state and LGA, and opens a chat. Messages that contain phone numbers, emails or social handles are blocked or masked.
4. The provider sends a **quote** with three money parts: workmanship, materials, other costs.
5. The customer accepts and pays through Paystack. The server verifies the payment itself (never trusting the browser) via webhook or verify call.
6. On confirmed payment: the job becomes `active`, contact details unlock, and the provider's wallet is credited (see escrow below).
7. The provider starts the job, then marks it complete. The customer confirms (or rejects, which sends it back to `in_progress`).
8. On confirmation: the held part of the provider's money is released and `completedJobs` goes up. The customer may rate once.
9. The provider requests a withdrawal. An admin sends the bank transfer **manually, outside the app**, then uploads a receipt to approve.

## How the platform earns (switchable by a super admin)

| Mode | What providers pay | What the platform takes |
|---|---|---|
| `subscription` (default) | 10,000 NGN per 30 days to be visible, contactable and able to use the job board | nothing from jobs |
| `commission` | no subscription | `commissionPercent` (default 15) of the **workmanship** part of each paid job. Materials and other costs are never taxed |

The mode and percent live in a single `PlatformSettings` document (key `platform`). The public endpoint `GET /api/platform/config` exposes them so the UI can show the right labels. The subscription fee itself (`10000`) is a constant in `backend:services/platformSettings.js` (`SUBSCRIPTION_FEE`) and is **not** configurable at runtime.

## Escrow split (applies in both modes)

For each paid job, after commission:

- Materials and other costs: released to the provider's wallet balance immediately.
- Workmanship: **60%** released immediately, **40%** held in `wallet.pendingEarnings` until the customer confirms completion.

## Secondary features

- A **job board**: a customer posts a job, subscribed (or, in commission mode, any approved) providers browse and apply, the customer messages an applicant, and the normal quote and payment flow takes over.
- Two-way **support chat** between any user and the admins.
- A public **contact form** that emails the admins.
- Live updates over **Socket.io**: new messages, typing, read receipts, notifications.
- Email via **Resend** for verification, resets, approvals, payments, withdrawals, subscriptions and admin alerts.
- Admin dashboard: stats, users, providers, quotes, contact list, activity, withdrawals, subscriptions, job postings, revenue model, admin accounts, support threads, CSV exports.
- An installable PWA manifest (no offline support, no service worker).

## Scale and maturity

- Frontend: about 14,300 lines across 56 source files. Three files hold most of the app: `ProviderDashboard.jsx` (3182 lines), `AdminDashboard.jsx` (2626), `Dashboard.jsx` (2410).
- Backend: about 8,200 lines across 47 JavaScript files (controllers, models, routes, services, middleware, config, one script).
- No automated tests, no CI configuration in either repo, no staging environment.
- The project history in `CLAUDE.md` describes three phases of work: hardening and payments (phase 1), real-time chat (phase 2), job lifecycle and customer or provider job views (phase 3). All three are present in the code. Later work added subscriptions, withdrawals, job postings, support chat, admin tooling and the revenue-model switch.
