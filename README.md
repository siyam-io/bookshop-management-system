# Folio & Spine — Book Shop & Bookstore Management System

A full-stack **Book Shop Storefront & Bookstore ERP** built with **Next.js (App Router, TypeScript)**, **PostgreSQL**, **Prisma ORM**, **Tailwind CSS**, **Zod**, and **Zustand**. Designed with an editorial aesthetic, full Light & Dark Mode support, custom JWT authentication with RBAC, FIFO batch-level inventory tracking, counter POS billing, and Bangladesh payment support (Cash on Delivery + SSLCommerz).

- **Live Production Demo:** https://siyam-bookshop.vercel.app
- **Admin Login (Quick Role Access):** https://siyam-bookshop.vercel.app/login
- **Health Check:** https://siyam-bookshop.vercel.app/api/health

---

## Key Features

### 1. Admin Back-Office (`/admin`)
Protected by Next.js Edge RBAC Middleware (`SUPER_ADMIN`, `STAFF`) with a collapsible sidebar covering 16 operational modules:

| Module | Route | Capabilities |
| :--- | :--- | :--- |
| Dashboard | `/admin` | Executive KPIs (Today's Sales, Total Revenue, Low Stock Alerts, Active Orders), 7-day revenue trend chart, low-stock watchlist, recent transactions |
| POS Panel | `/admin/pos` | Split-screen walk-in counter billing, instant title/ISBN/batch search, discount & VAT calculation, walk-in or registered customer selection, printable receipt |
| All Sales | `/admin/sales` | Unified Online + POS order ledger, status/channel filters, inline status updates, automatic stock restoration on cancellation, printable invoice |
| Customers | `/admin/customers` | Customer directory, lifetime spend calculation, contact details, per-customer order history |
| Book List | `/admin/books` | Searchable, filterable inventory table with Edit, Archive/Restore, and View Stock Batches |
| Add Books | `/admin/books/new` | Bibliographic form with cover URL or image upload preview and opening stock batch creation |
| Categories | `/admin/categories` | Full CRUD with parent/child hierarchy and book counts |
| Stock & Batches | `/admin/stock` | Batch-level cost/selling price tracking, FIFO remaining quantity, audited stock adjustments |
| Purchases | `/admin/purchases` | Supplier purchase orders that automatically restock books and create/update stock batches |
| Expenses | `/admin/expenses` | Track operational expenses (Rent, Utilities, Packaging, Marketing, Salaries, Maintenance) by category & date |
| Reports | `/admin/reports` | Date-filterable Profit & Loss (Sales vs. COGS & Expenses), Sales Report, Inventory Valuation, Expense Breakdown with CSV export |
| Staffs | `/admin/staffs` | Create staff accounts, assign `SUPER_ADMIN` / `STAFF` roles, toggle active access |
| Settings | `/admin/settings` | Store metadata, BDT currency, VAT rate, shipping thresholds, SSLCommerz Sandbox/Live configuration |
| Activity Logs | `/admin/activity-logs` | Immutable audit trail recording staff mutations across all modules |
| Profile | `/admin/profile` | Staff account details and password update |
| Storefront Manager | `/admin/storefront` | Edit homepage hero copy and curated featured book collection |

### 2. Customer Storefront (`/`)
- **Home (`/`)**: Editorial hero, curated categories, featured collection, bestsellers, new arrivals, and journal highlights.
- **Shop (`/shop`)**: Live catalog synced with Admin inventory — real-time search, category filtering, min/max BDT price range, in-stock filter, and sorting.
- **Book Detail (`/shop/[slug]`)**: Cover preview, ISBN, author, publisher, live stock status, quantity selector, and related titles.
- **Cart (`/cart` & Slide-over Drawer)**: Persistent Zustand cart with quantity controls, item removal, and subtotal.
- **Checkout (`/checkout`)**:
  - **Cash on Delivery (COD)**: Creates order immediately, deducts stock FIFO, redirects to confirmation.
  - **SSLCommerz**: Full gateway initiation (`/api/payment/sslcommerz/init`) plus `/success`, `/fail`, `/cancel`, and `/ipn` callback routes.
- **Auth & Account (`/login`, `/register`, `/account`)**: Custom JWT (`httpOnly`, `SameSite=Strict` access & refresh cookies), Quick Role Login switcher for demo testing, profile editor, and order history.
- **Content Pages**: `/services`, `/blog`, `/blog/[slug]`, `/about`, and `/contact` (persists inquiries to PostgreSQL).

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, strict TypeScript)
- **Database & ORM:** PostgreSQL + Prisma 6
- **Authentication:** `jose` (HS256 JWT access + refresh tokens in `httpOnly` cookies) + `bcryptjs`
- **Styling:** Tailwind CSS, Lucide Icons, `next-themes` (Light & Dark Mode)
- **Validation & State:** Zod (server & client), Zustand (Cart, POS, Toast notifications)

---

## Local Development Setup

### Prerequisites
- Node.js 20+
- PostgreSQL 14+

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and update `DATABASE_URL` and secrets:
```bash
cp .env.example .env
```

Required variables:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/bookshop_db?schema=public"
JWT_SECRET="your-64-char-random-hex-secret"
JWT_REFRESH_SECRET="your-different-64-char-random-hex-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# SSLCommerz Sandbox (or Live) Credentials
SSLCOMMERZ_STORE_ID="testbox"
SSLCOMMERZ_STORE_PASSWD="qwerty"
SSLCOMMERZ_IS_LIVE="false"

# Cloudinary Image Storage (Drag & Drop Uploads)
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

### 3. Push Schema & Seed Database
```bash
npx prisma db push
npm run db:seed
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Seeded Demo Accounts

You can also switch between these roles directly from `/login` using the **Quick Role Login** buttons:

| Role | Email | Password |
| :--- | :--- | :--- |
| Super Admin | `admin@folioandspine.com` | `Admin@123` |
| Staff | `staff@folioandspine.com` | `Staff@123` |
| Customer | `customer@folioandspine.com` | `Customer@123` |

---

## Deploying to Vercel

1. **Provision a Managed PostgreSQL Database** (e.g., Neon, Supabase, Prisma Postgres, or Railway) and copy the connection string.
2. **Import the GitHub Repository into Vercel**.
3. **Set Environment Variables** in Vercel Project Settings -> Environment Variables:
   - `DATABASE_URL` — your hosted PostgreSQL URL (use pooled URL if applicable)
   - `JWT_SECRET` — strong random 64-char hex string
   - `JWT_REFRESH_SECRET` — different strong random 64-char hex string
   - `NEXT_PUBLIC_APP_URL` — your production Vercel domain (e.g. `https://your-bookshop.vercel.app`)
   - `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWD`, `SSLCOMMERZ_IS_LIVE`
4. **Build Settings**:
   - Framework Preset: `Next.js`
   - Build Command: `npm run build` (automatically runs `prisma generate && next build`)
   - Install Command: `npm install` (runs `postinstall: prisma generate`)
5. **Push Schema & Seed Production Database** (run once from your terminal with the production `DATABASE_URL`):
   ```bash
   npx prisma db push
   npm run db:seed
   ```
6. **Verify Deployment**:
   Visit `https://your-bookshop.vercel.app/api/health` to confirm `{"status":"ok","database":"connected"}`.

---

## Project Structure

```text
prisma/
  schema.prisma          # Normalized PostgreSQL schema
  seed.ts                # Seed script (users, categories, 14 books, batches, orders, blog)
src/
  app/
    admin/               # 16 Admin ERP pages
    api/                 # 32 REST API routes (auth, admin, store, payment, contact)
    shop/, cart/, checkout/, account/, blog/, services/, about/, contact/
  components/
    ui/                  # Atomic design system (Button, Input, Modal, Drawer, DataTable, etc.)
    features/            # AdminShell, StoreShell, CartDrawer, BookCard, ShopCatalog
  lib/                   # prisma, auth (JWT), api helpers, activity logger, formatting utils
  services/              # FIFO stock deduction & restoration service
  store/                 # Zustand stores (cart, pos, toast)
  validators/            # Shared Zod schemas
  middleware.ts          # Edge RBAC route protection for /admin and /api/admin
```

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate Prisma Client and build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run db:push` | Sync Prisma schema to PostgreSQL |
| `npm run db:seed` | Seed sample data into PostgreSQL |
| `npm run db:studio` | Open Prisma Studio |
