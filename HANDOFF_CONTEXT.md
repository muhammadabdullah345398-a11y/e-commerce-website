# Project Context Handoff: ATELIER NOIR (Full-Stack Fashion E-Commerce Website)

I am continuing work on an existing project located at:
`c:\Users\nauze\e-commerce-website`

## Tech Stack
- **Frontend:** Next.js `15.2.4` (App Router), React `19`, TypeScript, Tailwind CSS `3.4.17`, Lucide React, `next/font/google` (`Playfair Display` + `Inter`)
- **Backend:** Next.js API Routes, Node.js, Zod validation
- **Database:** MySQL + Prisma ORM `^6.5.0`
- **Auth & Security:** `bcryptjs` password hashing, `jose` HS256 JWT in HTTP-only cookies, Edge-safe JWT helper (`src/lib/jwt.ts`), middleware protection (`src/middleware.ts`)
- **Design Theme:** Minimalist luxury fashion aesthetic — Obsidian Black (`#111110`), Ivory (`#FAF9F6`), Sand/Beige (`#E8E1D5`), Taupe (`#9C8461`), Stone (`#6E6A63`), Light Grey (`#F2F1EE`).

## Current Workspace Status (Already Completed)
- **All application code is written and in place.**
- **Dependencies installed:** `node_modules/` and `package-lock.json` exist.
- **Environment file exists:** `.env` exists (configured locally — do not print or overwrite secrets). `.env.example` is also present.
- **Next.js build/dev cache exists:** `.next/` exists (app has already been started/built locally at least once).
- **All 12 image assets are present in `public/images/`:**
  - All 12 photorealistic JPGs in `public/images/`: `hero-banner.jpg`, `promo-banner.jpg`, `men-tshirt.jpg`, `men-hoodie.jpg`, `men-shirt.jpg`, `men-jeans.jpg`, `women-dress.jpg`, `women-top.jpg`, `women-kurti.jpg`, `women-jeans.jpg`, `men-watch.jpg`, `women-watch.jpg`
  - Note: `next.config.ts` has `images: { unoptimized: true, dangerouslyAllowSVG: true, ... }`.
- **Standalone helpers created:**
  - `preview/index.html` — Instant static visual preview (no server/DB needed)
  - `start-website.bat` — One-click Windows launcher script
  - `scripts/setup-assets.ps1` — Asset copy script (already executed)
  - `prisma/schema.sql` — Standalone MySQL DDL reference
  - `README.md` — Full installation & setup guide

## Folder Structure & Key Files
- **Prisma:** `prisma/schema.prisma`, `prisma/schema.sql`, `prisma/seed.ts`
  - Tables: `users`, `categories`, `products`, `cart_items`, `addresses`, `orders`, `order_items`, `reviews`, `wishlist_items`, `newsletter_subscribers`, `contact_messages`
  - Seed data (`npm run db:seed`): 3 categories (`men`, `women`, `watches`), 10 products (4 Men's, 4 Women's, 2 Watches), 15 reviews, 2 sample orders, default Admin (`admin@ateliernoir.com` / `AdminPassword123!`) and Customer (`elena.vance@example.com` / `Customer123!`).
- **Core Libs (`src/lib/`):** `prisma.ts`, `jwt.ts` (Edge-safe), `auth.ts`, `validation.ts` (Zod), `utils.ts`, `types.ts`, `products.ts`, `api-error.ts`
- **Middleware:** `src/middleware.ts` protects `/admin/:path*` (requires `ADMIN` role) and `/account/:path*` (requires authentication).
- **Providers (`src/components/providers/`):** `AppProviders.tsx`, `ToastProvider.tsx`, `AuthProvider.tsx`, `CartProvider.tsx` (`localStorage` persistence + MySQL sync when signed in), `WishlistProvider.tsx`
- **UI Components (`src/components/`):**
  - `layout/`: `Navbar.tsx`, `CartDrawer.tsx`, `Footer.tsx`
  - `product/`: `ProductCard.tsx`, `ProductDetailClient.tsx`
  - `shop/`: `ProductCatalogClient.tsx` (filtering by category/price/size/color/stock/keyword + sorting)
  - `home/`: `NewsletterForm.tsx`
  - `ui/`: `StarRating.tsx`
- **Storefront Pages (`src/app/`):**
  - `/` (`page.tsx`) — Homepage (announcement bar, navbar, hero, value pillars, featured categories, trending, promo banner, new arrivals, customer reviews, newsletter, footer)
  - `/shop` & `/shop/[category]` (`men`, `women`, `watches`, `new-arrivals`)
  - `/products/[slug]` — Gallery, variants, stock, Add to Cart, Buy Now, reviews, related products
  - `/cart`, `/wishlist`, `/contact`, `/checkout` (Cash on Delivery, server-side price calculation, atomic Prisma stock decrement), `/order-confirmation/[orderNumber]`
  - `/login`, `/register`, `/forgot-password` (token-based reset), `/account` (profile + saved addresses CRUD), `/account/orders`
  - SEO & Error pages: `loading.tsx`, `not-found.tsx`, `error.tsx`, `robots.ts`, `sitemap.ts`
- **Admin Dashboard (`src/app/admin/`):**
  - `layout.tsx` (dedicated sidebar shell)
  - `/admin` — KPIs (Total Sales, Orders, Customers, Products), status breakdown, low-stock alerts, recent orders
  - `/admin/products` — Full CRUD, quick inline stock edit, image file upload (`POST /api/admin/upload` saving to `public/uploads/`)
  - `/admin/categories` — Create/delete categories
  - `/admin/orders` — Expandable line items & status updates (`PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`)
  - `/admin/customers` — Directory with order counts & total spend
- **API Routes (`src/app/api/`):**
  - Auth: `auth/register`, `auth/login`, `auth/logout`, `auth/me`, `auth/forgot-password`, `auth/reset-password`
  - Account: `account/profile`, `account/addresses`
  - Store: `products`, `categories`, `cart`, `wishlist`, `reviews`, `orders`, `newsletter`, `contact`
  - Admin (`requireAdmin()`): `admin/overview`, `admin/products`, `admin/products/[id]`, `admin/categories`, `admin/orders`, `admin/customers`, `admin/upload`

## Environment & User Notes
- OS: Windows (`c:\Users\nauze\e-commerce-website`). PowerShell execution policy can restrict `npm.ps1`, so use `npm.cmd` or `cmd.exe` if needed.
- User prefers communicating in **Roman Urdu**.
- The user previously asked how to run the project in the browser and how to get a shareable link. We provided local run commands, `preview/index.html`, `start-website.bat`, and suggested Vercel/Railway for public deployment.
- Currently open documents in editor: `src/app/api/admin/upload/route.ts` and `preview/index.html`.

## Possible Next Steps (Ask or wait for user's instruction)
1. Verify whether MySQL is connected and `npm run db:push && npm run db:seed` ran cleanly (check live storefront & `/admin`).
2. Test `npm run build` and fix any TypeScript/Next.js build issues if found.
3. All 10 products and both banners now use real photorealistic `.jpg` images.
4. Help deploy the app publicly (e.g., Vercel + Railway MySQL) if the user wants a live `https://` URL.
5. Note on `src/app/api/admin/upload/route.ts`: serverless hosts like Vercel do not persist local `public/uploads/` writes — switch to S3, Cloudinary, or Vercel Blob before production cloud deployment.

Please read this context carefully and wait for my next instruction in Roman Urdu.
