# 04 - Folder and File Structure

Line counts are from the code at the time of writing. Detailed per-file behaviour is in `06_FRONTEND_DOCUMENTATION.md` (frontend) and `07_BACKEND_DOCUMENTATION.md` (backend).

## Frontend: `C:\Users\HP\Desktop\Services\serviceprovider`

```
serviceprovider/
  CLAUDE.md                  project handoff notes written during earlier phases (partly outdated, see 17)
  README.md                  unmodified Vite template text, says nothing about this project
  package.json, package-lock.json
  vite.config.js             react + tailwind plugins, no proxy, no aliases
  vercel.json                SPA rewrite + no-cache header
  eslint.config.js           flat config, react-hooks and react-refresh
  eslint_admin_out.txt       empty leftover file (0 bytes)
  index.html                 fonts, PWA tags, gtag snippet, #root
  .env.example               names only: VITE_API_URL, VITE_PAYSTACK_PUBLIC_KEY (listed in .gitignore)
  .env.local                 real local values (ignored by git, never print it)
  .gitignore                 ignores node_modules, dist, *.local, .env, .env.example
  .claude/launch.json        preview config: name "frontend", npm run dev, port 5173
  .claude/settings.local.json  local tool permissions (do not commit)
  dist/                      build output (ignored)
  public/
    manifest.webmanifest     PWA manifest, theme #1E7A34
    icons/icon-192.png, icon-512.png, icon-512-maskable.png
    favicon.svg, icons.svg
  src/
    main.jsx                 12   React root and BrowserRouter
    App.jsx                  160  route table
    index.css                25   Tailwind import and :root colour tokens
    App.css                  0    empty
    assets/                  dashlogo.png, hero.png, navlogo.jpg, navlogoo.png, react.svg, vite.svg
    constants/serviceCategories.js     57   10 category groups, FLAT_SERVICES
    context/AuthContext.jsx            241  user auth state and calls
    hooks/
      useCustomerDashboard.js          106  dashboard data, search, favourites, 15 s polling
      useProviderDashboard.js          103  provider dashboard data and profile updates
      useSocket.js                     44   one socket connection
      useLocations.js                  70   states and LGAs, cached
      usePlatformConfig.js             44   revenue mode, commission %, fee
    services/
      api.js                           59   customer-side fetch wrapper (object `api`)
      providerApi.js                   82   provider-side fetch wrapper (object `api`)
    utils/apiError.js                  25   friendlyErrorMessage
    Pages/                             route-level marketing pages
      HomePage.jsx 26, AboutUs.jsx 268, FAQ.jsx 227, Contact.jsx 307, HowItWorks.jsx 200,
      Pricing.jsx 163, ProviderGuide.jsx 122, AuthCallback.jsx 50
    components/
      ProtectedRoute.jsx               55   ProtectedRoute and PublicRoute
      AdminProtectedRoute.jsx          21
      ScrollToTop.jsx 17, GlobalWhatsAppButton.jsx 17, WhatsAppButton.jsx 19, icons/WhatsAppIcon.jsx 11
      Navbar/Navbar.jsx 122, Footer/Footer.jsx 168, Faq/Faq.jsx 88
      Herosection/  Hero 186, AboutUs 64, FeaturedCategories 65, HowItworks 60, StatsBanner 46
      Legal/        PrivacyPolicy 148, TermsOfService 168
      Auth/         Login 152, SignUp 223, EmailVerification 246, ForgotPassword 114,
                    ResetPassword 133, AdminLogin 104, AuthLayout 84, GoogleButton 24
      Dashboard/
        Dashboard.jsx              2410 customer dashboard
        ProviderDashboard.jsx      3182 provider dashboard
        AdminDashboard.jsx         2626 admin dashboard
        ProviderProfileModal.jsx   218  public provider profile popup
        ComingSoon.jsx             290  placeholder page (route commented out in App.jsx)
      provider/ProviderSetup.jsx   325  identity-document onboarding form
      payment/PaystackPaymentModal.jsx 202, ContactReveal.jsx 90
      support/SupportChat.jsx      200  two-way support chat widget
```

## Backend: `C:\Users\HP\Desktop\Services\server`

```
server/
  CLAUDE.md                  pointer to the frontend repo's CLAUDE.md
  package.json, package-lock.json
  .env                       real secrets (never print)
  .env.example               names of all variables, empty values
  .gitignore                 node_modules, .env, .env.local, logs
  index.js              105  app wiring, webhook mount, routes, error handlers, startup
  socket.js             155  Socket.io server, emitNewMessage
  config/
    database.js 33      mongoose.connect, exits the process on failure
    jwt.js 29           sign and verify, throws at boot if JWT_SECRET missing
    corsOrigins.js 48   allowed origins and isOriginAllowed
    cloudinary.js 10    cloudinary v2 configured from env
    passport.js 79      Google strategy
  middleware/
    auth.js 104         protect, authorize
    rateLimiter.js 42   authLimiter, loginLimiter, verificationLimiter, contactLimiter
    validate.js 62      signupValidation, loginValidation, handleValidationErrors
    requireSubscription.js 39   requireActiveSubscription
    messageFilter.js 106        MessageFilter.filterMessage (phone, email, social, keywords)
  routes/
    authRoutes 37, customerRoutes 44, providerRoutes 110, adminRoutes 83, paymentRoutes 18,
    supportRoutes 12, contactRoutes 9, locationRoutes 11, platformRoutes 20
  controllers/
    authController 489, customerController 1116, providerController 1141, adminController 1066,
    paymentController 479, supportController 133, contactController 40, locationController 28
  models/
    User 152, ServiceProvider 207, Conversation 79, Transaction 47, Withdrawal 50, Review 40,
    JobPosting 83, Favorite 22, Notification 11, SupportThread 27, VerificationToken 46,
    Admin 46, PlatformSettings 20, Job 36 (UNUSED)
  services/
    emailService 974, schedulerService 279, paystackService 91, platformSettings 64,
    notificationService 35
  data/nigeriaLocations.js 245   37 states, 774 LGAs, validators
  utils/jobSummary.js            getJobQuote(conversation)
  scripts/createAdmin.js         one-off: seed the first super admin (reads ADMIN_SEED_* env)
```

## Where to look for common tasks

| Task | Files |
|---|---|
| Change a route's URL | `backend:routes/<area>Routes.js`, then every frontend caller (search the URL string) |
| Change what a page shows | the component under `frontend:src/components` or `src/Pages` |
| Change quote fields | `backend:models/Conversation.js`, `providerController.sendQuote`, `paymentController.initialize`, `frontend:ProviderDashboard.jsx` (`QuoteForm`, `ProviderQuoteBubble`), `Dashboard.jsx` (`CustomerQuoteBubble`), `PaystackPaymentModal.jsx` |
| Change money rules | `backend:paymentController.js`, `customerController.confirmJobCompletion`, `services/platformSettings.js`, `models/Transaction.js`, `models/ServiceProvider.js` (wallet) |
| Change email wording | `backend:services/emailService.js` |
| Add a state or LGA | `backend:data/nigeriaLocations.js` only |
| Add a service category | `frontend:src/constants/serviceCategories.js` (the backend stores `serviceType` as free lowercase text, it does not validate against categories) |

## Files that look important but are not

- `frontend:src/App.css` is empty.
- `frontend:README.md` is the stock Vite README.
- `frontend:src/components/Dashboard/ComingSoon.jsx` exists but its route is commented out in `App.jsx`.
- `backend:models/Job.js` is imported by nothing.
- `backend:controllers/authController.js` method `getCurrentUser` has no route.
- `frontend:eslint_admin_out.txt` is empty.
