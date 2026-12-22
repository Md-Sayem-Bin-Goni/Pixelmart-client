# PixelMart Client

Frontend application for the **PixelMart** multi-vendor digital marketplace, built with Next.js App Router, TypeScript, Tailwind CSS v4, and `lucide-react`.

## Tech Stack
- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript (`strict`, zero `tsc` errors)
- **Styling:** Tailwind CSS v4 + custom theme tokens + Dark/Light mode
- **Auth & API:** Better Auth cookie sessions (`credentials: "include"`) + typed `apiFetch` client

## Key Routes
- **Public:** `/`, `/explore`, `/products/[slug]`, `/sellers`, `/sellers/[id]`, `/help`, `/become-seller`, `/login`, `/register`
- **Buyer Dashboard:** `/cart`, `/checkout`, `/dashboard/orders`, `/dashboard/orders/[id]`, `/dashboard/wishlist`, `/dashboard/profile`, `/dashboard/security`
- **Seller Studio:** `/dashboard/seller`, `/dashboard/seller/products`, `/dashboard/seller/products/new`, `/dashboard/seller/products/[id]/edit`, `/dashboard/seller/sales`, `/dashboard/seller/payouts`, `/dashboard/seller/settings`
- **Admin Console:** `/dashboard/admin`, `/dashboard/admin/products`, `/dashboard/admin/seller-applications`, `/dashboard/admin/users`
- **SEO & Fallbacks:** `/sitemap.xml`, `/robots.txt`, `not-found.tsx`, `error.tsx`

## Local Setup
```bash
cp .env.example .env.local
npm install
npx tsc --noEmit
npm run lint
npm run build
npm run dev