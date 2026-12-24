# ATELIER NOIR — Full-Stack Fashion E-Commerce Website

A modern, responsive luxury fashion and watches e-commerce platform built with **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS**, **Prisma ORM**, **MySQL**, and **Lucide React**.

---

## Tech Stack

- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS, Lucide React, `next/font/google` (`Playfair Display` + `Inter`), Next.js Image Optimization
- **Backend:** Next.js API Routes, Node.js, Zod validation
- **Auth & Security:** `bcryptjs` password hashing, `jose` HS256 JWT in HTTP-only cookies, Edge route protection middleware (`src/middleware.ts`), server-side price recalculation & transactional stock updates
- **Database:** MySQL + Prisma ORM (`users`, `categories`, `products`, `cart_items`, `addresses`, `orders`, `order_items`, `reviews`, `wishlist_items`, `newsletter_subscribers`, `contact_messages`)

---

## Project Structure

```text
├── prisma/
│   ├── schema.prisma          # Relational MySQL schema with indexes & relations
│   ├── schema.sql             # Standalone SQL DDL reference script
│   └── seed.ts                # Seeds 3 categories, 10 products, reviews, users & orders
├── public/
│   ├── images/                # Product & editorial imagery (SVG + copied JPG assets)
│   └── uploads/               # Admin-uploaded product photos
├── scripts/
│   └── setup-assets.ps1       # Copies the 7 generated photorealistic JPGs into public/images/
└── src/
    ├── middleware.ts          # Protects /admin (ADMIN role) & /account routes
    ├── lib/                   # prisma, auth, validation, utils, products, types, api-error
    ├── components/
    │   ├── home/              # NewsletterForm
    │   ├── layout/            # Navbar, CartDrawer, Footer
    │   ├── product/           # ProductCard, ProductDetailClient
    │   ├── providers/         # AppProviders, AuthProvider, CartProvider, WishlistProvider, ToastProvider
    │   ├── shop/              # ProductCatalogClient (filters & sorting)
    │   └── ui/                # StarRating
    └── app/
        ├── page.tsx                              # Luxury Homepage
        ├── shop/page.tsx                         # All Products
        ├── shop/[category]/page.tsx              # Men / Women / Watches / New Arrivals
        ├── products/[slug]/page.tsx              # Product Details + Reviews + Related
        ├── cart/page.tsx                         # Full Shopping Cart
        ├── wishlist/page.tsx                     # Saved Wishlist
        ├── checkout/page.tsx                     # Checkout (Cash on Delivery)
        ├── order-confirmation/[orderNumber]/     # Order Receipt Page
        ├── contact/page.tsx                      # Contact Us (persisted to DB)
        ├── login/ & register/ & forgot-password/ # Authentication Flow
        ├── account/ & account/orders/            # User Profile, Addresses & Orders
        ├── admin/                                # Role-protected Admin Dashboard
        │   ├── page.tsx                          # Overview KPIs, Low Stock & Recent Orders
        │   ├── products/page.tsx                 # CRUD Products + Image Upload + Quick Stock
        │   ├── categories/page.tsx               # Manage Categories
        │   ├── orders/page.tsx                   # View Orders & Update Status
        │   └── customers/page.tsx                # Registered Customer Directory
        └── api/                                  # REST API Endpoints
```

---

## Setup & Installation Instructions

### 1. Copy Generated Fashion Images (1 command)

The 7 AI-generated photorealistic images are saved locally. Run this script once from PowerShell in the project folder to copy them into `public/images/`:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-assets.ps1
```

This installs:
- `hero-banner.jpg`, `promo-banner.jpg`
- `men-hoodie.jpg`, `men-shirt.jpg`, `men-jeans.jpg`
- `women-jeans.jpg`, `women-watch.jpg`

All 10 product photos and both editorial banners are photorealistic `.jpg` assets in `public/images/` (`men-tshirt.jpg`, `men-hoodie.jpg`, `men-shirt.jpg`, `men-jeans.jpg`, `women-dress.jpg`, `women-top.jpg`, `women-kurti.jpg`, `women-jeans.jpg`, `men-watch.jpg`, `women-watch.jpg`, `hero-banner.jpg`, `promo-banner.jpg`), and you can replace any product image anytime using the **Admin Dashboard → Products → Upload File** feature.

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and update your MySQL credentials and JWT secret:

```powershell
Copy-Item .env.example .env
```

Example `.env`:
```env
DATABASE_URL="mysql://root:your_password@localhost:3306/atelier_noir"
JWT_SECRET="generate-a-long-random-hex-secret"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
SEED_ADMIN_EMAIL="admin@ateliernoir.com"
SEED_ADMIN_PASSWORD="AdminPassword123!"
```

Generate a strong `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Set Up the MySQL Database

Ensure MySQL 8.x is running locally (via MySQL Installer, XAMPP, Laragon, or Docker), then create the database and push the Prisma schema:

```sql
CREATE DATABASE atelier_noir CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Push the schema and generate Prisma Client:
```bash
npm run db:generate
npm run db:push
```

*(Alternatively, run `npx prisma migrate dev --name init` or execute `prisma/schema.sql` directly in MySQL Workbench / phpMyAdmin.)*

### 5. Seed Initial Products, Categories, Users & Reviews

```bash
npm run db:seed
```

This seeds:
- **3 Categories:** Men's Clothing, Women's Clothing, Watches
- **10 Products:** 4 Men's, 4 Women's, 2 Watches (with prices, discounts, sizes, colors, stock & ratings)
- **15 Product Reviews**
- **2 Sample Orders** (for admin dashboard analytics)
- **Default Accounts:**
  - **Admin:** `admin@ateliernoir.com` / `AdminPassword123!`
  - **Customer:** `elena.vance@example.com` / `Customer123!`

### 6. Start the Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to browse the storefront, or [http://localhost:3000/admin](http://localhost:3000/admin) after signing in as Admin.

---

## Production Build

```bash
npm run build
npm run start
```
