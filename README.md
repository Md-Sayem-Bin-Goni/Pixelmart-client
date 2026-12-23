# PixelMart Client

Frontend application for **PixelMart**, a multi-vendor digital marketplace for vetted UI kits, code templates, icon packs, fonts, and 3D assets from independent creators. Built with **Next.js 16 App Router**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

## Overview

The client delivers the public storefront, buyer checkout flow, seller studio, and admin console. It talks to the companion Express API (`pixelmart-server`) through a typed `apiFetch` client using Better Auth cookie sessions (`credentials: "include"`). All privileged authorization is enforced on the server; client guards keep navigation and UI states clean.

## Features

- **Storefront & Discovery:** Asymmetric home page, featured/trending sections, category chips, and a searchable `/explore` catalog with URL-synced filters (category, file type, price range, sort), a mobile filter drawer, and pagination (6 items per page, page numbers, Previous/Next, and `Showing X–Y of Z assets` summary).
- **AI Asset Finder:** `AiRecommendationsSection` on `/` and at the top of `/help`, with prompt suggestions, provider badge (`AI-Ranked` vs `Fallback Match`), and a clear error banner with Retry.
- **Product Details & Reviews:** Image gallery, specs, discount display, Add to Cart, Buy Now, wishlist, and a verified-buyer review form.
- **Cart & Checkout:** Persistent cart (`localStorage`) with cross-tab sync and sign-out cleanup; buyer-only checkout wired to SSLCommerz hosted payment.
- **Payment Status Pages:** `/payment/success`, `/payment/failed`, and `/payment/cancelled` views that resolve the order summary and retry once if the payment is still pending right after redirect.
- **Buyer Dashboard:** Orders & downloads, order receipts, wishlist, reviews, profile settings, security, and seller application.
- **Seller Studio:** Overview analytics, paginated product management (search/status tabs, numbered pagination), product create/edit, sales & earnings, payouts, and settings.
- **Admin Console:** User management, seller application review, product moderation, and review moderation.
- **Auth & UX:** Email/password and Google OAuth via Better Auth, dark/light theme with `next-themes`, responsive layouts, skeletons, empty states, toasts, and accessible role guards.

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack)
- **UI:** React 19, Tailwind CSS v4, `lucide-react`, `next-themes`
- **Language:** TypeScript (`strict`)
- **Auth & API:** Better Auth React client + typed `apiFetch` with `credentials: "include"`
- **Validation:** Zod
- **Quality:** ESLint, `tsc --noEmit`, `next build`

## Key Routes

- **Public:** `/`, `/explore`, `/products/[slug]`, `/sellers`, `/sellers/[id]`, `/cart`, `/help`, `/become-seller`, `/login`, `/register`, `/unauthorized`
- **Payment Status:** `/payment/success`, `/payment/failed`, `/payment/cancelled`
- **Buyer Dashboard:** `/checkout`, `/dashboard/orders`, `/dashboard/orders/[id]`, `/dashboard/wishlist`, `/dashboard/become-seller`, `/dashboard/reviews`, `/dashboard/profile`, `/dashboard/security`
- **Seller Studio:** `/dashboard/seller`, `/dashboard/seller/products`, `/dashboard/seller/products/new`, `/dashboard/seller/products/[id]/edit`, `/dashboard/seller/sales`, `/dashboard/seller/payouts`, `/dashboard/seller/settings`
- **Admin Console:** `/dashboard/admin`, `/dashboard/admin/products`, `/dashboard/admin/seller-applications`, `/dashboard/admin/users`
- **SEO & Fallbacks:** `/sitemap.xml`, `/robots.txt`, `not-found.tsx`, `error.tsx`, `loading.tsx`

## Security & Environment Variables

- Only browser-safe variables are exposed through `NEXT_PUBLIC_*`, and all supported variable **names** are listed in [`.env.example`](.env.example): `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_APP_URL`.
- No server secrets (`GEMINI_API_KEY`, `IMGBB_API_KEY`, `SSLCOMMERZ_STORE_PASSWORD`, `MONGODB_URI`, `BETTER_AUTH_SECRET`, etc.) exist in client source, `NEXT_PUBLIC_*` variables, or configuration. Sensitive integrations are proxied through the Express API.
- `AuthContext` checks `authClient.getSession()` first to avoid noisy requests for signed-out visitors, then loads `/api/users/me`. Blocked accounts receive the `AccountBlockedScreen` and client storage (`pixelmart_*`) is cleared.
- Never commit `.env.local`; keep real values local or in your hosting provider.

## Local Setup

### Prerequisites

- Node.js 20+
- Running `pixelmart-server` instance (default `http://localhost:5000`)

### Steps

```bash
cd pixelmart-client
cp .env.example .env.local
# Fill in NEXT_PUBLIC_API_URL and NEXT_PUBLIC_APP_URL
npm install
npm run dev
```

Open `http://localhost:3000`.

### Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Authentication & Session/JWT Verification

Authentication is handled by **Better Auth** on the Express API at `${NEXT_PUBLIC_API_URL}/api/auth`. The client uses `createAuthClient` with `credentials: "include"` so the browser sends Better Auth's **HttpOnly signed session cookie** on every request. The client does not store JWTs or credentials in `localStorage`/`sessionStorage`, and Better Auth session verification happens server-side on each protected call.

### Client Session Flow

1. `AuthProvider` calls `authClient.getSession()` on load; if a user is present it fetches `/api/users/me` to hydrate the profile, role, and block status.
2. `apiFetch` always sends `credentials: "include"`. A `403` blocked-account response dispatches `ACCOUNT_BLOCKED_EVENT`, which clears cart/user state and shows the suspended-account screen.
3. Sign-out clears all `pixelmart_*` storage keys immediately, resets user/cart state, then calls `authClient.signOut()` best-effort.
4. Google OAuth uses `callbackURL`/`errorCallbackURL` on the current origin (or `NEXT_PUBLIC_APP_URL` during SSR).

### Role-Based Route Protection

`RoleGuard` (wrapped by `DashboardShell` and `/checkout`) enforces the following UX behavior:

- **Loading:** Shows a "Verifying your session..." state while `AuthProvider` resolves.
- **Unauthenticated:** Redirects to `/login` via `router.replace` and never renders protected content.
- **Blocked account:** Shows `AccountBlockedScreen` with sign-out action.
- **Wrong role:** Shows an "Access Restricted" card explaining the current role and links to the user's role home (`/dashboard/admin`, `/dashboard/seller`, or `/dashboard/orders`).

| Allowed Roles | Routes |
| --- | --- |
| Any authenticated role (`buyer`, `seller`, `admin`) | `/checkout` (buyer-only UI enforced inside), `/dashboard/orders`, `/dashboard/orders/[id]`, `/dashboard/wishlist`, `/dashboard/reviews`, `/dashboard/profile`, `/dashboard/security` |
| `buyer`, `seller` | `/dashboard/become-seller` |
| `seller`, `admin` | `/dashboard/seller` and all `/dashboard/seller/**` pages |
| `admin` only | `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/products`, `/dashboard/admin/seller-applications` |

`/dashboard` redirects signed-out users to `/login` and signed-in users to their role dashboard. `/checkout` also blocks non-buyer roles with a "Buyer Account Required" screen matching the server's `verifyBuyerPurchase` guard. These guards are UX only — the Express API independently verifies the Better Auth session and role on every privileged endpoint.

## Key API Endpoints Consumed

Base URL: `NEXT_PUBLIC_API_URL` (see `src/lib/env.ts`). Responses use `{ success, message, data, meta? }`.

### Auth & Users

- `ALL /api/auth/*` — Better Auth sign-up, sign-in, sign-out, session, and Google OAuth.
- `GET /api/users/me`, `PATCH /api/users/me` — Current profile.
- `GET /api/users/admin/all`, `PATCH /api/users/admin/:id/role`, `PATCH /api/users/admin/:id/block` — Admin user management.
- `POST /api/seller-applications`, `GET /api/seller-applications/me` — Seller onboarding; admin list/review under `/api/seller-applications/admin/*`.

### Products & Pagination

- `GET /api/products?search=&category=&fileType=&minPrice=&maxPrice=&minRating=&sort=&page=&limit=` — Explore catalog. `/explore` requests `limit=6` and displays `meta` pagination (`page`, `limit`, `total`, `totalPages`).
- `GET /api/products/featured`, `GET /api/products/trending`, `GET /api/products/:idOrSlug` — Home sections and product details.
- `POST /api/products/seller`, `GET /api/products/seller/mine`, `PATCH /api/products/seller/:id`, `DELETE /api/products/seller/:id` — Seller catalog.
- `GET /api/products/admin/all`, `PATCH /api/products/admin/:id/status`, `DELETE /api/products/admin/:id` — Admin moderation.
- `GET /api/products/:id/download` — Verified paid-download guard.

### Orders & SSLCommerz

- `POST /api/orders` — Create order (buyer only, server-side pricing).
- `GET /api/orders/mine` — Buyer orders (`page`, `limit`, `meta`).
- `GET /api/orders/:id`, `GET /api/orders/:id/download[/:productId]`, `POST /api/orders/:id/confirm-payment` — Receipt, download, and confirmation.
- `GET /api/orders/seller/sales` — Seller sales/earnings ledger.
- `POST /api/payments/init` and `POST /api/payments/sslcommerz/init` — Start SSLCommerz checkout and redirect to `gatewayPageURL`.
- `GET|POST /api/payments/sslcommerz/success|fail|cancel` and `POST /api/payments/sslcommerz/ipn` — Server callbacks that validate payment and redirect users to `/payment/success`, `/payment/failed`, or `/payment/cancelled`.

### Reviews

- `GET /api/reviews/:productId` — Product reviews.
- `POST /api/reviews/:productId` — Create/update a verified-buyer review.
- `GET /api/reviews/mine`, `PATCH /api/reviews/:reviewId`, `DELETE /api/reviews/:reviewId`.
- `GET /api/reviews/seller/mine` — Seller product reviews.
- `GET /api/reviews/admin/all` — Admin review moderation.

### Uploads

- `POST /api/uploads/image` — Registration profile-image upload (`multipart/form-data` field `image`/`file` or JSON base64). Sends to the server proxy (imgbb key stays server-side); the client surfaces exact server errors and keeps direct image URL input as a fallback.

### AI Recommendations

- `POST /api/ai/recommendations` — Body `{ query, category?, limit? }`. Returns `{ reply, recommendations, summary, provider }` where `provider` is `gemini` (`AI-Ranked`) or `fallback` (`Fallback Match`), powering the AI Finder on `/` and `/help` with a retry banner on failure.

### Analytics & Health

- `GET /api/analytics/admin` — Admin dashboard summary.
- `GET /api/health` — API health check.
