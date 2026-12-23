# PixelMart Client Audit Report

## 1. Routes & Pages (`src/app/`)

### Special & SEO Files
- [layout.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/layout.tsx) — Root layout (`Plus_Jakarta_Sans`, `Inter`, `AppShell`).
- [error.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/error.tsx) — Route error boundary with retry (`reset()`) and Home link.
- [not-found.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/not-found.tsx) — Custom 404 page with Home, Explore, and Help links.
- [robots.ts](file:///c:/Project_PH/64/pixelmart-client/src/app/robots.ts) — Allows public routes; disallows `/dashboard/`, `/checkout/`, `/api/`.
- [sitemap.ts](file:///c:/Project_PH/64/pixelmart-client/src/app/sitemap.ts) — Lists `/`, `/explore`, `/sellers`, `/help`, `/become-seller`.

### Public Pages
- `/` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/page.tsx)
- `/explore` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/explore/page.tsx)
- `/products/[slug]` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/products/[slug]/page.tsx)
- `/sellers` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/sellers/page.tsx)
- `/sellers/[id]` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/sellers/[id]/page.tsx)
- `/cart` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/cart/page.tsx)
- `/help` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/help/page.tsx)

### Auth & Checkout Pages
- `/login` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/login/page.tsx)
- `/register` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/register/page.tsx)
- `/checkout` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/checkout/page.tsx) (protected)

### Payment Status Pages
- `/payment/success` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/payment/success/page.tsx)
- `/payment/failed` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/payment/failed/page.tsx)
- `/payment/cancelled` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/payment/cancelled/page.tsx)

*(All three wrap [PaymentStatusView.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/payment/PaymentStatusView.tsx), reading `orderId`/`order_id`, `tran_id`/`tranId`/`transactionId`, and `message`/`reason` query params.)*

### Dashboard Routes (`/dashboard/**`)
- `/dashboard` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/page.tsx) (role-based redirector)
- `/dashboard/orders` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/orders/page.tsx)
- `/dashboard/orders/[id]` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/orders/[id]/page.tsx)
- `/dashboard/wishlist` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/wishlist/page.tsx)
- `/dashboard/become-seller` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/become-seller/page.tsx)
- `/dashboard/profile` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/profile/page.tsx)
- `/dashboard/security` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/security/page.tsx)
- `/dashboard/seller` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/seller/page.tsx)
- `/dashboard/seller/products` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/seller/products/page.tsx)
- `/dashboard/seller/products/new` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/seller/products/new/page.tsx)
- `/dashboard/seller/products/[id]/edit` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/seller/products/[id]/edit/page.tsx)
- `/dashboard/seller/sales` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/seller/sales/page.tsx)
- `/dashboard/seller/payouts` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/seller/payouts/page.tsx)
- `/dashboard/seller/settings` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/seller/settings/page.tsx)
- `/dashboard/admin` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/admin/page.tsx)
- `/dashboard/admin/users` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/admin/users/page.tsx)
- `/dashboard/admin/products` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/admin/products/page.tsx)
- `/dashboard/admin/seller-applications` — [page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/admin/seller-applications/page.tsx)

> **Note:** [robots.ts](file:///c:/Project_PH/64/pixelmart-client/src/app/robots.ts#L11) and [sitemap.ts](file:///c:/Project_PH/64/pixelmart-client/src/app/sitemap.ts#L14) reference `/become-seller`, whereas the actual route is `/dashboard/become-seller`.

---

## 2. Auth & Role Guards

- **Auth Client:** Better Auth (`createAuthClient` in [auth-client.ts](file:///c:/Project_PH/64/pixelmart-client/src/lib/auth-client.ts)) pointing to `${clientEnv.apiUrl}/api/auth` with `credentials: "include"`.
- **Session Provider:** [AuthContext.tsx](file:///c:/Project_PH/64/pixelmart-client/src/context/AuthContext.tsx) checks `authClient.getSession()` before calling `/api/users/me` (avoids 401s on public pages). Also listens for `ACCOUNT_BLOCKED_EVENT` and shows `AccountBlockedScreen`.
- **Route Protection Matrix:**
  - **Public (no login required):** `/`, `/explore`, `/products/[slug]`, `/sellers`, `/sellers/[id]`, `/cart`, `/help`, `/login`, `/register`, `/payment/*`.
  - **Any authenticated role (`["buyer", "seller", "admin"]`):** `/checkout`, `/dashboard/orders`, `/dashboard/orders/[id]`, `/dashboard/wishlist`, `/dashboard/profile`, `/dashboard/security`.
  - **Buyer / Seller (`["buyer", "seller"]`):** `/dashboard/become-seller`.
  - **Seller / Admin (`["seller", "admin"]`):** `/dashboard/seller`, `/dashboard/seller/products`, `/dashboard/seller/products/new`, `/dashboard/seller/products/[id]/edit`, `/dashboard/seller/sales`, `/dashboard/seller/payouts`, `/dashboard/seller/settings`.
  - **Admin only (`["admin"]`):** `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/products`, `/dashboard/admin/seller-applications`.
- **Redirect Behavior:**
  - [RoleGuard.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/auth/RoleGuard.tsx): Redirects unauthenticated users via `router.replace("/login")`. Blocked users see `AccountBlockedScreen`. Wrong-role users see an "Access Restricted" card with a button linking to their role home (`/dashboard/admin`, `/dashboard/seller`, or `/dashboard/orders`).
  - [dashboard/page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/page.tsx): Redirects to `/login` when signed out, or to `/dashboard/admin`, `/dashboard/seller`, or `/dashboard/orders` based on `user.role`.
  - `Buy Now` on [ProductDetailsClient.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/products/ProductDetailsClient.tsx#L121-L125): Redirects signed-out users to `/login?redirect=...`. *(Note: [GoogleOAuthButton.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/auth/GoogleOAuthButton.tsx#L53) reads `next` or `callbackUrl`, not `redirect`.)*
- **Google Login:** Present on **both** `/login` and `/register` via [GoogleOAuthButton.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/auth/GoogleOAuthButton.tsx). Uses `window.location.origin` (fallback `clientEnv.appUrl`) for `callbackURL` and `errorCallbackURL`.

---

## 3. Implemented Core Features

- **Home Sections** ([src/app/page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/page.tsx)): Asymmetric hero with search bar, category chips (`UI Kits`, `Code Templates`, `Icon Packs`, `Fonts`, `3D Assets`), bento preview stats, Featured Assets (`/api/products/featured`), Trending Now (`/api/products/trending`, capped to 4), and AI Asset Finder section.
- **Explore Filters / Sort / Pagination** ([src/app/explore/page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/explore/page.tsx)): URL-synced search, category, file type (`FIG`, `ZIP`, `SVG`, `PDF`, `PSD`, `BLEND`), min/max price, sort (`newest`, `popular`, `rating`, `price_asc`, `price_desc`), pagination (`limit=12`), mobile slide-over filter drawer, and reset button.
- **Product Details & Reviews:**
  - Server-fetched initial product with client fallback ([products/[slug]/page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/products/[slug]/page.tsx), [ProductDetailsClient.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/products/ProductDetailsClient.tsx)), image gallery switcher, description, tags, specs, discount display, `Add to Cart` (deduplicated single-license check), `Buy Now`, and `WishlistButton`.
  - [ProductReviewsSection.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/products/ProductReviewsSection.tsx): Fetches & submits reviews to `/api/reviews/:productId` with 1–5 star selector, 3–500 char validation, auth prompt for guests, and verified-buyer 403 handling.
- **Cart Persistence** ([CartContext.tsx](file:///c:/Project_PH/64/pixelmart-client/src/context/CartContext.tsx), [cart-storage.ts](file:///c:/Project_PH/64/pixelmart-client/src/lib/cart-storage.ts)): Persists to `localStorage` under `pixelmart_cart_v1`, deduplicates items by `productId`/`_id`/`slug`, clamps quantities (`1–20`), syncs across tabs via `storage` event, and stays empty for signed-out visitors.
- **Sign-Out Cleanup:** [AuthContext.tsx](file:///c:/Project_PH/64/pixelmart-client/src/context/AuthContext.tsx#L41-L47) and [cart-storage.ts](file:///c:/Project_PH/64/pixelmart-client/src/lib/cart-storage.ts#L34-L53) clear `pixelmart_*` keys (including `pixelmart_cart_v1` and legacy cart keys) from both `localStorage` and `sessionStorage`, dispatch `CART_CLEARED_EVENT`/`CART_UPDATED_EVENT`, and reset user/cart React state immediately. `CartProvider` also resets when `userId` changes or becomes `null`.
- **Wishlist** ([WishlistButton.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/products/WishlistButton.tsx), [dashboard/wishlist/page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/dashboard/wishlist/page.tsx)): Client-side persistence in `localStorage` (`pixelmart_wishlist_v1`) with custom `pixelmart:wishlist-updated` event sync.
- **AI Asset Finder UI** ([AiRecommendationsSection.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/products/AiRecommendationsSection.tsx)): `POST /api/ai/recommendations` with prompt input, suggestion chips, `AbortController` cancellation, loading skeletons, fallback/provider badge (`Fallback Match` vs `AI-Ranked`), assistant reply banner, recommendation cards, and empty/error states.
- **SSLCommerz Buy Now Flow:** [order-payment.ts](file:///c:/Project_PH/64/pixelmart-client/src/lib/order-payment.ts) calls `POST /api/payments/init` (`gateway: "sslcommerz"`, `currency: "BDT"`) and redirects to `gatewayPageURL`. Wired into both **Buy Now — Instant License** on product details and checkout on [checkout/page.tsx](file:///c:/Project_PH/64/pixelmart-client/src/app/checkout/page.tsx) (which clears the cart before redirecting).
- **Order Download Button Behavior:** [download.ts](file:///c:/Project_PH/64/pixelmart-client/src/lib/download.ts) fetches with `credentials: "include"`. Binary responses trigger a real file download via Blob + `<a download>` using `Content-Disposition` or `fileType`. JSON responses are converted into a formatted `<productName>-license-receipt.txt` file download rather than opening raw JSON in a new tab. Both `/dashboard/orders` and `/dashboard/orders/[id]` show inline `Toast` feedback.

---

## 4. UI/UX Essentials

- **Dark/Light Theme Toggle:** `next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`) in [ThemeProvider.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/ThemeProvider.tsx) with hydration-safe [ThemeToggle.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/ThemeToggle.tsx) in the navbar.
- **Navbar Avatar Dropdown:** [Navbar.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/layout/Navbar.tsx) renders user avatar or initials fallback, name/email, role badge, links (`My Dashboard`, `Saved Assets`, `Profile Settings`), and `Sign Out`. Supports outside-click and `Escape` close, plus `⌘K`/`Ctrl+K`/`/` search focus.
- **Loading Skeletons / Spinners:** `animate-pulse` skeletons on home, explore, product details, AI finder, orders, order receipt, wishlist, and payment fallback; `Loader2` spinners in `RoleGuard`, `DashboardPage`, `AiRecommendationsSection`, and `Button` (`isLoading`).
- **Empty States:** Present on Home (featured/trending), Explore (no matches + Reset Filters), Checkout (empty cart), Orders, Order Receipt (no items), Wishlist, Reviews, and AI Asset Finder.
- **Toast Notifications:** Reusable [Toast.tsx](file:///c:/Project_PH/64/pixelmart-client/src/components/ui/Toast.tsx) (auto-dismiss 5s, accessible `role="alert"/"status"`), used on `/dashboard/orders` and `/dashboard/orders/[id]`. Other pages use inline feedback banners.
- **Responsive Layout:** Sticky responsive navbar with mobile drawer, mobile filter drawer on `/explore`, collapsible mobile menu in `DashboardShell`, and responsive CSS grids (`sm:`, `md:`, `lg:`, `xl:`) across pages.

---

## 5. Environment Variable Names Used in Code

No secret values are included. Only these variable names are referenced in `src/`:
- `NEXT_PUBLIC_API_URL` ([src/lib/env.ts](file:///c:/Project_PH/64/pixelmart-client/src/lib/env.ts))
- `NEXT_PUBLIC_APP_URL` ([src/lib/env.ts](file:///c:/Project_PH/64/pixelmart-client/src/lib/env.ts), [src/app/robots.ts](file:///c:/Project_PH/64/pixelmart-client/src/app/robots.ts), [src/app/sitemap.ts](file:///c:/Project_PH/64/pixelmart-client/src/app/sitemap.ts))
- `NODE_ENV` ([src/lib/env.ts](file:///c:/Project_PH/64/pixelmart-client/src/lib/env.ts))

---

## 6. Git History

- **Total commits:** `52`
- **`git log --oneline -n 5`:**
```text
b779ef6 fix(auth): align credentials, Google callbackURL, and session reset
1a5cc0b fix(orders): trigger proper file download instead of opening raw JSON in new tab
b7372ba fix(auth,cart): add Google login to signup page and reset cart state on sign out
c4d5b09 feat(checkout): wire Buy Now — Instant License directly to SSLCommerz payment page
528a5ef feat(client): add payment status routes and align production API, auth, and SEO env URLs
```
