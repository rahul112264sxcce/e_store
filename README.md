# Next E-Store

Full-stack e-commerce app (Next.js frontend + FastAPI backend).

This document covers **authentication**, **categories / subcategories**, **products**, **cart**, **orders**, **payments**, and **notifications**.

---

## Table of contents

1. [Authentication](#authentication)
2. [Categories & subcategories](#categories--subcategories)
3. [Products](#products)
4. [Cart](#cart)
5. [Orders](#orders)
6. [Payments](#payments)
7. [Notifications](#notifications)

---

# Authentication

## Architecture overview

Auth is split across two layers:

| Layer | Technology | Responsibility |
|--------|------------|----------------|
| **Frontend** | NextAuth.js (JWT session) | Login UI, session cookie, role in token, route guards |
| **Backend** | FastAPI + JWT (access + refresh) | User DB, password hashing, token issue/refresh, API protection |

The frontend does **not** call protected APIs with only the NextAuth cookie. Client requests attach the backend **access token** from the session:

```
Browser → NextAuth session (JWT) → axios interceptor → Authorization: Bearer <access_token> → FastAPI
```

---

## Auth flows

### Email / password (credentials)



1. User submits `components/auth/login-form.tsx`.
2. NextAuth `CredentialsProvider` calls `POST /auth/login`.
3. On success, JWT callback stores `accessToken`, `refreshToken`, `role`, `profile_image`, etc.
4. `/auth/post-login` reads role and redirects (see [Role-based redirects](#role-based-redirects)).

### Google OAuth

1. User clicks Google sign-in (NextAuth `GoogleProvider`).
2. NextAuth receives Google `id_token`.
3. JWT callback exchanges it with `POST /auth/google`.
4. Backend verifies token with Google, creates or updates user, returns backend tokens.
5. Same post-login redirect as credentials.

### Registration

1. User submits `components/auth/signup-form.tsx`.
2. `POST /auth/register` creates an active user (role defaults to `customer`).
3. Response includes tokens; user can sign in immediately.

### Token refresh

- Access tokens expire; the NextAuth JWT callback refreshes via `POST /auth/refresh` when expired.
- Axios 401 handler retries once after fetching an updated session.

---

## User roles

| Role | Value | Default access |
|------|--------|----------------|
| Customer | `customer` | Storefront, cart, orders, account settings |
| Staff | `staff` | (reserved for future use) |
| Admin | `admin` | `/admin/*` |
| Super Admin | `super_admin` | `/admin/*` + full user management |
| Delivery Agent | `delivery_agent` | `/delivery/*` |

### Role-based redirects

After login, `app/auth/post-login/page.tsx` uses `lib/auth-redirect.ts`:

| Role | Redirect |
|------|----------|
| `delivery_agent` | `/delivery` |
| `admin`, `super_admin` | `/admin/users` |
| `customer` (and others) | `/` |

### Super admin (single account, DB only)

`super_admin` **cannot** be assigned from the admin UI or API. Create exactly one super admin manually:



### Role change rules (admin panel)

| Actor | Can assign | Cannot do |
|--------|------------|-----------|
| `admin` | `customer`, `staff`, `delivery_agent`, `admin` | Assign or edit `super_admin` users |
| `super_admin` | Same assignable roles as admin | Assign `super_admin`; change existing `super_admin` users |

Enforced in `backend/app/users/services/users_services.py` and `frontend/app/(admin)/admin/users/user-role-dialog.tsx`.

---

## Backend auth API

Base path: `{BACKEND_BASE_URL}/auth` (e.g. `http://localhost:8000/flow/api/auth`).

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/login` | Public | Email + password login (rate limited) |
| `POST` | `/register` | Public | Complete registration |
| `POST` | `/google` | Public | Exchange Google `id_token` for backend tokens |
| `POST` | `/refresh` | Public | Refresh access token |
| `POST` | `/change-password` | Bearer | Change password (logged-in user) |
| `POST` | `/profile-image` | Bearer | Upload profile photo (multipart `file`) |

### Login response shape

```json
{
  "success": true,
  "data": {
    "access_token": "...",
    "refresh_token": "...",
    "token_type": "bearer",
    "user": {
      "id": 1,
      "role": "customer",
      "first_name": "Jane",
      "last_name": "Doe",
      "profile_image": "https://..."
    }
  }
}
```

### Protected route middleware (backend)

| Dependency | Allows |
|------------|--------|
| `get_current_user` | Any valid access token |
| `require_admin` | `admin`, `super_admin` |
| `require_delivery_agent` | `delivery_agent` |
| `require_admin_or_delivery_agent` | `admin`, `super_admin`, `delivery_agent` |

Defined in `backend/app/utils/auth_middleware.py`. Access tokens must have `type: "access"` and a valid `email` claim.

---

## Frontend auth

### Routes

| Path | Purpose |
|------|---------|
| `/auth/login` | Login page |
| `/auth/signup` | Registration page |
| `/auth/post-login` | Role-based redirect after sign-in |

### Key files

```
frontend/
  app/auth/                    # Route pages (thin wrappers)
  app/api/auth/[...nextauth]/  # NextAuth API handler
  components/auth/               # login-form, signup-form, account-settings-dialog, etc.
  lib/auth.ts                  # NextAuth options, JWT/session callbacks
  lib/auth-redirect.ts         # Post-login redirect by role
  middleware.ts                # Protects /admin and /delivery
  api-server/axios/axios.ts    # Attaches Bearer token from session
```

### Route protection (middleware)

`frontend/middleware.ts` uses NextAuth `withAuth`:

- `/admin/*` → requires `admin` or `super_admin`
- `/delivery/*` → requires `delivery_agent`

Unauthenticated users are sent to `/auth/login`.

### Session fields

Extended in `lib/types/next-auth.d.ts`:

- `session.user.id`, `role`, `firstName`, `lastName`, `image`
- `session.accessToken`, `session.refreshToken`

### Account settings (logged-in users)

Avatar menu → **Account settings** (`components/auth/account-settings-dialog.tsx`):

- **Profile** — upload photo via `POST /auth/profile-image`; updates `session.user.image`
- **Security** — change password via `POST /auth/change-password`

---

## Environment variables

### Backend (`backend/.env`)

```env
# Database
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=e_store

# JWT (access + refresh tokens)
JWT_SECRET=your-long-random-secret

# API prefix and CORS
BACKEND_BASE_URL=/flow/api
FRONTEND_URL=http://localhost:3000

# Google OAuth (server verifies id_token audience)
OAUTH_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# Razorpay (online payments)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret

# SMTP (order dispatch emails to customers)
MAIL_USERNAME=your@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=your@gmail.com
MAIL_PORT=465
MAIL_SERVER=smtp.gmail.com
MAIL_FROM_NAME=Flow E-Store
```

### Frontend (`frontend/.env.local`)

```env
# NextAuth
AUTH_SECRET=your-nextauth-secret
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000

# Backend API (must match BACKEND_BASE_URL host + prefix)
NEXT_PUBLIC_API_URL=http://localhost:8000/flow/api

# Google OAuth (client-side sign-in)
OAUTH_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
OAUTH_GOOGLE_CLIENT_SECRET=your-google-client-secret

# Razorpay checkout modal (must match backend RAZORPAY_KEY_ID)
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
```

Generate secrets:

```bash
openssl rand -base64 32
```

### Google OAuth setup

1. Create OAuth credentials in [Google Cloud Console](https://console.cloud.google.com/).
2. Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
3. Use the same **Client ID** in both backend and frontend env files.
4. **Client secret** is frontend-only (NextAuth).

### First-time setup (auth)

1. Create MySQL database and configure `backend/.env`.
2. Start backend: `cd backend && uv run uvicorn main:app --reload`
3. Configure `frontend/.env.local` and start frontend: `cd frontend && npm run dev`
4. Register at `/auth/signup`, then promote super admin in MySQL (see above).
5. Log out and log back in.

---

# Categories & subcategories

Categories organize products and power the storefront navigation menu. The app uses a **two-level hierarchy**: top-level **categories** and **subcategories** (no third level).

---

## Data model

All categories live in one `categories` table. Parent/child is self-referential via `parent_id`:

| Field | Description |
|--------|-------------|
| `id` | Primary key |
| `name` | Display name (2–150 chars) |
| `description` | Optional text |
| `parent_id` | `NULL` = top-level category; set = subcategory |
| `image_url` / `image_file_id` | Optional ImageKit image (categories only in practice) |
| `is_deleted` / `deleted_at` | Soft delete flag |

**Uniqueness:** `(name, parent_id)` must be unique — the same subcategory name can exist under different parents, but not twice under the same parent.

```
Tea (parent_id: null)          ← top-level category
├── Green Tea (parent_id: 1)   ← subcategory
└── Black Tea (parent_id: 1)   ← subcategory
Coffee (parent_id: null)
└── Espresso (parent_id: 2)
```

Products link to categories through the `product_categories` many-to-many table (a product can belong to multiple categories/subcategories).

---

## Hierarchy rules (backend)

Enforced in `backend/app/categories/services/categories_services.py`:

| Rule | Behavior |
|------|----------|
| Max depth | **2 levels only** — subcategories cannot have children |
| Parent must exist | `parent_id` must point to a valid top-level category |
| No circular parents | Updating `parent_id` walks the tree to prevent loops |
| Unique names | Duplicate name under same parent is rejected |
| Soft delete | Deleting a category also soft-deletes all descendants |
| Linked products | Products in deleted categories are soft-deleted too |

---

## Backend categories API

Base path: `{BACKEND_BASE_URL}/categories` (e.g. `http://localhost:8000/flow/api/categories`).

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/` | Public | List categories (paginated, filterable) |
| `GET` | `/{category_id}` | Public | Get one category by ID |
| `POST` | `/` | Admin | Create category or subcategory |
| `PATCH` | `/{category_id}` | Admin | Update category |
| `DELETE` | `/{category_id}` | Admin | Soft delete category (+ children + linked products) |

### List query parameters

| Param | Type | Description |
|--------|------|-------------|
| `page` | int | Page number (default `1`) |
| `limit` | int | Page size (default `10`) |
| `search` | string | Filter by name |
| `parent_id` | int | Subcategories of a specific parent |
| `top_level_only` | bool | Only categories where `parent_id` is null |
| `subcategories_only` | bool | Only rows where `parent_id` is set |

### Create / update payload

```json
{
  "name": "Green Tea",
  "description": "Optional description",
  "parent_id": 1,
  "image_url": "https://ik.imagekit.io/...",
  "image_file_id": "file_id_from_imagekit"
}
```

- Omit `parent_id` (or send `null`) for a **top-level category**.
- Set `parent_id` to a top-level category ID for a **subcategory**.

### List response shape

```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": 1,
        "name": "Tea",
        "description": null,
        "parent_id": null,
        "parent_name": null,
        "children_count": 2,
        "image_url": "https://..."
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "total_pages": 1
    }
  }
}
```

---

## Admin UI (`/admin/categories`)

### Key files

```
frontend/app/(admin)/admin/categories/
  page.tsx              # Server fetch + CategoryList
  category-list.tsx     # Table, filters, pagination
  category-form.tsx     # Add/edit category & subcategory dialogs
  category-table-row.tsx
  category-image-cell.tsx

frontend/api-server/
  services/category-services.ts
  hooks/category-hooks.ts
```

### Views and filters

The admin list supports three views via toggle buttons:

| View | API flags | Shows |
|------|-----------|--------|
| **All** | (none) | Categories and subcategories |
| **Categories** | `top_level_only=true` | Top-level only |
| **Subcategories** | `subcategories_only=true` | Subcategories only |

Click **View subcategories** on a category row to filter by `parent_id` for that parent.

### Add / edit flows

| Action | Form state | Notes |
|--------|------------|-------|
| Add Category | `add_category` | Name, description, optional image |
| Add Sub Category | `add_sub_category` | Name, description, **one or more parent categories** |
| Edit Category | `edit_category` | Updates single top-level row |
| Edit Subcategory | `edit_subcategory` | Can attach/detach multiple parents (see below) |

### Subcategory multi-parent behavior (frontend)

The backend stores **one row per (name, parent_id)**. The admin form presents a single subcategory name with a **multi-select parent** UI:

- **Create:** one API `POST` per selected parent (same name/description/image).
- **Edit:** updates existing rows, creates rows for newly selected parents, deletes rows for removed parents.

Example: subcategory “Loose Leaf” under both “Tea” and “Coffee” = two DB rows with the same name and different `parent_id`.

### Category images

- Uploaded via `POST /upload/image?folder=/category-images` (ImageKit).
- Stored as `image_url` + `image_file_id` on the category row.
- Max size: 5 MB (validated in `category-form.tsx`).
- Replacing/removing an image deletes the old ImageKit file when applicable.

---

## Storefront usage

The header navigation builds a category tree from the public categories API:

```
frontend/components/storefront/layout/header/index.tsx
```

1. Fetches categories (`page=1`, `limit=100`).
2. `buildCategoryTree()` groups rows with `parent_id` under their parent.
3. Desktop: nested nav menu; mobile: accordion with subcategory links.
4. Links use `/products?category_id={id}`.

Only non-deleted categories are returned by the API.

---



---

# Products

Products are the sellable items in the catalog. Each product has pricing, stock, an optional image, category links, and flags for **active** (visible on the storefront) and **featured** (badge on the product detail page).

---

## Data model

| Field | Description |
|--------|-------------|
| `id` | Primary key |
| `name` | Display name (2–150 chars) |
| `description` | Optional text |
| `price` | Decimal (`Numeric(10, 2)`), must be &gt; 0 |
| `stock_quantity` | Integer, default `0` |
| `image_url` / `image_file_id` | Optional ImageKit image |
| `is_active` | `true` = shown on public catalog; inactive products are hidden from storefront lists |
| `is_featured` | `true` = shows a **Featured** badge on the product detail page |
| `is_deleted` / `deleted_at` | Soft delete flag |

Products link to categories through the `product_categories` many-to-many table (see [Categories & subcategories](#categories--subcategories)). A product must belong to at least one category when created or updated.

---

## Backend products API

Base path: `{BACKEND_BASE_URL}/products` (e.g. `http://localhost:8000/flow/api/products`).

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/` | Public | List products (paginated, filterable, sortable) |
| `GET` | `/{product_id}` | Public | Get one product by ID |
| `POST` | `/` | Admin | Create product |
| `PATCH` | `/{product_id}` | Admin | Update product |
| `DELETE` | `/{product_id}` | Admin | Soft delete product |

### List query parameters

| Param | Type | Default | Description |
|--------|------|---------|-------------|
| `page` | int | `1` | Page number |
| `limit` | int | `10` | Page size |
| `search` | string | — | Filter by product name |
| `category_id` | int | — | Products linked to this category |
| `is_featured` | bool | — | Filter by featured flag |
| `is_active` | bool | — | Filter by active flag (storefront uses `true`) |
| `sort_by` | string | `created_at` | `created_at` or `price` |
| `sort_order` | string | `desc` | `asc` or `desc` |

Invalid `sort_by` values fall back to `created_at`.

### Create / update payload

```json
{
  "name": "Lavender Bloom Tea",
  "description": "Calming floral blend",
  "price": 299.00,
  "stock_quantity": 50,
  "category_ids": [1, 3],
  "image_url": "https://ik.imagekit.io/...",
  "image_file_id": "file_id_from_imagekit",
  "is_active": true,
  "is_featured": false
}
```

- `category_ids` must contain at least one unique positive ID.
- `PATCH` accepts partial fields (`exclude_unset`).

### List response shape

```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": 1,
        "name": "Lavender Bloom Tea",
        "description": "Calming floral blend",
        "price": "299.00",
        "stock_quantity": 50,
        "category_ids": [1, 3],
        "categories": [{ "id": 1, "name": "Tea" }],
        "image_url": "https://...",
        "is_active": true,
        "is_featured": false,
        "created_at": "2026-01-15T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "total_pages": 1
    }
  }
}
```

---

## Admin UI (`/admin/products`)

### Key files

```
frontend/app/(admin)/admin/products/
  page.tsx                    # Server fetch + ProductList
  product-list.tsx            # Table, order filter, pagination
  product-table-row.tsx
  product-form/
    product-create-form.tsx
    product-edit-form.tsx
    product-form-fields.tsx
    product-image-field.tsx

frontend/api-server/
  services/product-services.ts
  hooks/product-hooks.ts
```

### List behavior

| Control | Behavior |
|---------|----------|
| **Order** | Newest first (`sort_order=desc`) or Oldest first (`sort_order=asc`); always sorts by `created_at` |
| **Pagination** | Configurable rows per page (default 10) |
| **Table columns** | Image, name, price, stock, categories, active, featured, actions |

Admin list does **not** expose price sorting — only creation-date order. Price sorting is for the public storefront.

### Add / edit flows

| Field | Notes |
|--------|-------|
| Name, price, stock | Required on create |
| Categories | Multi-select; at least one required |
| Image | Uploaded via `POST /upload/image?folder=/product-images` (ImageKit) |
| Active | Inactive products stay in admin but are hidden from public lists |
| Featured | Marks the product for the **Featured** badge on `/products/[productId]` |

Delete is a **soft delete** (`is_deleted=true`); deleted products no longer appear in list queries.

---

## Storefront usage

### Home page — Featured products (`/`)

The **Customer favorites** section shows **4 product cards**:

```
frontend/app/(public)/page.tsx
frontend/components/storefront/products/products-section.tsx
frontend/components/storefront/products/products-grid.tsx
```

| Setting | Value |
|---------|--------|
| `limit` | `4` |
| `showSort` | `false` |
| `is_active` | `true` |
| Default sort | Price low → high (`sort_by=price`, `sort_order=asc`) |
| Grid | 2 columns on tablet, 4 columns on large screens |

**View all products** links to `/products`.

> The home section title is “Featured products”, but the grid loads the first 4 **active** products (not filtered by `is_featured`). Use the admin **Featured** toggle to control the badge on individual product pages.

### Products page (`/products`)

Full catalog with client-side sorting:

| Setting | Value |
|---------|--------|
| `limit` | `12` (default) |
| `showSort` | `true` |
| `is_active` | `true` |
| Sort options | Price: Low to High / Price: High to Low |
| Category filter | `?category_id={id}` from header nav links |

```
frontend/app/(public)/products/page.tsx
frontend/components/storefront/products/products-grid.tsx
```

### Product detail (`/products/[productId]`)

- Fetches a single product by ID.
- Shows **Featured** badge when `is_featured` is `true`.
- Inactive or deleted products are not shown on the storefront.

---

## Sorting summary

| Surface | Sort control | `sort_by` | `sort_order` options |
|---------|--------------|-----------|----------------------|
| Admin `/admin/products` | Order only | `created_at` (fixed) | Newest first (`desc`), Oldest first (`asc`) |
| Home featured section | None (fixed) | `price` | `asc` |
| Public `/products` | Price dropdown | `price` | Low→High (`asc`), High→Low (`desc`) |

---

# Cart

The cart lets customers collect products before checkout. The backend uses two tables: **`carts`** (one basket per user) and **`cart_items`** (one row per product in that basket). The frontend also keeps a **cookie cart** for guests and syncs it to the server after login.

---

## Why `Cart` and `CartItem` are separate

| Table | Role | Key fields |
|--------|------|------------|
| **`carts`** | Container — “whose basket is this?” | `user_id` (unique), timestamps |
| **`cart_items`** | Line items — “what’s inside?” | `cart_id`, `product_id`, `quantity`, `snap_price` |

`Cart` has **no `product_id`**. Products live on `CartItem`, linked through `cart_id`. One user → one cart → many cart items.

```
User (id=5)
  └── Cart (id=12, user_id=5)
        ├── CartItem (product_id=10, quantity=2, snap_price=299)
        └── CartItem (product_id=20, quantity=1, snap_price=450)
```

The unique constraint `(cart_id, product_id)` ensures each product appears once per cart; adding the same product again updates `quantity`.

---

## Data model

### `carts`

| Field | Description |
|--------|-------------|
| `id` | Primary key |
| `user_id` | FK to `users.id` — **one cart per user** |
| `created_at` / `updated_at` | Cart lifecycle timestamps |

A cart row is created **lazily** on the first add-to-cart for that user.

### `cart_items`

| Field | Description |
|--------|-------------|
| `id` | Primary key |
| `cart_id` | FK to `carts.id` (cascade delete) |
| `product_id` | FK to `products.id` |
| `quantity` | Integer, minimum 1 |
| `snap_price` | Price at add/update time (`Numeric(10, 2)`) |
| `created_at` / `updated_at` | Line item timestamps |

**`snap_price`** stores the price when the item was added or last updated. At read time the API also returns **`live_price`** from the current product record so the UI can show price changes.

---

## Add to cart flow (logged-in user)


1. Frontend sends only `product_id` and `quantity` — **not** `cart_id` or `user_id`.
2. Backend resolves the user from the access token.
3. Service finds or creates `Cart` by `user_id`, then finds or creates `CartItem` by `cart.id` + `product_id`.
4. Stock and active-product checks run before insert/update.

---

## Backend cart API

Base path: `{BACKEND_BASE_URL}/cart` (e.g. `http://localhost:8000/flow/api/cart`).

All endpoints require a valid **Bearer access token** (`get_current_user`).

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Get current user's cart and items |
| `POST` | `/items` | Add item (or increase quantity if product already in cart) |
| `PATCH` | `/items/{product_id}` | Update quantity for one product |
| `DELETE` | `/items/{product_id}` | Remove one product from cart |
| `DELETE` | `/` | Clear all items (cart row remains) |
| `POST` | `/merge` | Merge guest cookie items into server cart (after login) |

### Request bodies

**Add item** (`POST /items`):

```json
{
  "product_id": 5,
  "quantity": 1
}
```

**Update item** (`PATCH /items/{product_id}`):

```json
{
  "quantity": 3
}
```

**Merge** (`POST /merge`):

```json
{
  "items": [
    { "product_id": 5, "quantity": 2, "snap_price": 299.00 }
  ]
}
```

### Response shape

All cart mutations return the same payload:

```json
{
  "success": true,
  "data": {
    "cart": {
      "id": 12,
      "user_id": 5,
      "created_at": "...",
      "updated_at": "..."
    },
    "items": [
      {
        "id": 1,
        "product_id": 5,
        "quantity": 2,
        "snap_price": 299.00,
        "live_price": 299.00,
        "name": "Lavender Bloom Tea",
        "image_url": "https://...",
        "stock_quantity": 50,
        "is_active": true,
        "category_name": "Tea"
      }
    ]
  }
}
```

If the user has no cart yet, `cart` is `null` and `items` is `[]`.

---

## Frontend cart architecture

### Guest vs logged-in

| User state | Storage | Backend calls |
|------------|---------|---------------|
| **Guest** | Cookie `estore_cart` (7-day expiry) | None on add/remove/update |
| **Logged in** | Cookie + server DB | Sync every cart action to API |

### Key files

```
frontend/
  components/storefront/cart/
    cart-provider.tsx       # React context, cookie + server sync
    cart-drawer.tsx         # Cart UI in header
    add-to-cart-button.tsx
    cart-price.tsx          # snap vs live price display
  lib/
    cart.ts                 # Local cart helpers (add, remove, subtotal)
    cart-cookie.ts          # Read/write estore_cart cookie
    cart-sync.ts            # API sync wrappers
    types/cart-types.d.ts   # CartItem, CartLineItem types
  api-server/services/
    cart-services.ts        # GET/POST/PATCH/DELETE /cart/*
```

### What the frontend sends to the backend

The frontend **never sends the full `Cart` object**. It sends small payloads; the token identifies the user:

| UI action | API call |
|-----------|----------|
| Add to cart | `POST /cart/items` with `{ product_id, quantity }` |
| Change quantity | `PATCH /cart/items/{product_id}` with `{ quantity }` |
| Remove item | `DELETE /cart/items/{product_id}` |
| Clear cart | `DELETE /cart` |
| After login | `POST /cart/merge` with cookie items |

**Add to cart (logged in)** — optimistic local update first, then server sync:

1. Update cookie/local state immediately (fast UI).
2. Call `syncAddCartItem(productId, quantity)`.
3. Apply server response back to state and cookie.

### Login merge

On session load (`cart-provider.tsx`):

1. `GET /cart` fetches server cart.
2. If cookie has items not yet on the server → `POST /cart/merge`.
3. Cookie and React state are updated from the API response.

### Price display (`snap_price` vs `live_price`)

`resolveCartLine()` in `lib/cart.ts` compares stored `snap_price` with current `live_price`:

| Status | Meaning | Checkout uses |
|--------|---------|---------------|
| `same` | Price unchanged | `snap_price` |
| `dropped` | Product got cheaper | `live_price` (customer benefit) |
| `increased` | Product got more expensive | `snap_price` (locked at add time) |

---

# Orders

Orders turn a server cart into a placed purchase with a shipping address, line-item snapshots, and a status lifecycle (admin fulfillment + delivery).

---

## Setup

### 1. Database tables

On backend startup, SQLAlchemy creates (if missing):

| Table | Purpose |
|--------|---------|
| `addresses` | Customer shipping addresses |
| `orders` | Order header (status, total, payment method) |
| `order_items` | Frozen product lines (`snap_price`, quantity) |

Optional manual migration (if `ensure_orders_payments_tables` is enabled in `main.py`):

```bash
cd backend && uv run uvicorn main:app --reload
```

Tables are also created via `Base.metadata.create_all` in the app lifespan.

### 2. Roles for fulfillment

| Role | Access |
|------|--------|
| `customer` | Checkout, own orders |
| `admin` / `super_admin` | `/admin/orders` — pack, ship, cancel |
| `delivery_agent` | `/delivery/orders` — deliver or cancel with proof |

Assign roles from **Admin → Users** (except `super_admin`, which is set in MySQL).

### 3. Prerequisites

- User must be **logged in** at checkout (server cart required).
- At least one **shipping address** (created at checkout or via API).
- Products in cart must be **active** with sufficient **stock** (validated at order create; stock is deducted when order moves to `confirmed` or `processing`).

### 4. Key backend files

```
backend/app/orders/
  models/orders_models.py       # Address, Order, OrderItem
  schemas/orders_schemas.py     # Request validation
  repositories/orders_repositoriess.py
  services/orders_services.py   # Business logic + status rules
  services/stock_service.py     # Stock deduct / restore on status change
  controllers/orders_controllers.py
  routes/orders_routes.py
```

### 5. Key frontend files

```
frontend/app/(public)/checkout/page.tsx     # Address form + place order
frontend/app/(public)/orders/               # Customer order list / detail
frontend/app/(admin)/admin/orders/          # Admin order management
frontend/app/(delivery)/delivery/orders/    # Delivery agent queue
frontend/api-server/services/order-services.ts
frontend/lib/address-form-schema.ts         # Checkout address validation (Zod)
```

---

## Data model

### `addresses`

| Field | Description |
|--------|-------------|
| `user_id` | Owner (FK → `users.id`) |
| `full_name`, `phone_number` | Contact for delivery |
| `address_line1`, `address_line2`, `city`, `state`, `pincode`, `country` | Shipping location |
| `is_default` | Default selection at checkout |

Orders store **`address_id` only** (not a full address snapshot). Updating an address later affects how old orders display unless you change that in code.

### `orders`

| Field | Description |
|--------|-------------|
| `order_number` | Unique, e.g. `ORD-260612143022123456` |
| `status` | Lifecycle state (see below) |
| `total_amount` | Sum of line totals at checkout |
| `payment_method` | `razorpay` or `cod` |
| `cancellation_proof_url`, `cancellation_proof_type` | Proof when delivery cancels |
| `cancelled_by_user_id`, `cancelled_at` | Who/when cancelled (mainly delivery agent) |

### `order_items`

Snapshot per cart line: `product_id`, `product_name`, `quantity`, `snap_price`, `total_price`.

---

## Order status lifecycle

```text
pending → confirmed → processing → shipped → delivered
                ↓           ↓           ↓
            cancelled   cancelled   cancelled (delivery + proof)
delivered → refunded (admin only)
```

| Status | Meaning |
|--------|---------|
| `pending` | Created; payment not completed (Razorpay) or awaiting confirmation |
| `confirmed` | Paid (Razorpay) or COD accepted — **stock deducted** |
| `processing` | Admin marked as packed |
| `shipped` | Admin sent dispatch email — visible to **delivery agents** |
| `delivered` | Delivery agent confirmed receipt |
| `cancelled` | Cancelled by admin or delivery |
| `refunded` | Admin refunded after delivery — stock restored |

**Admin UI** displays `processing` as **“packed”**.

Delivery agents only see orders with status `shipped`, `delivered`, or `cancelled` via `GET /orders/delivery`.

---

## Backend orders API

Base path: `{BACKEND_BASE_URL}/orders` (e.g. `http://localhost:8000/flow/api/orders`).

### Customer (Bearer token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/address` | Create shipping address |
| `GET` | `/address` | List addresses |
| `PATCH` | `/address/{id}` | Update address |
| `DELETE` | `/address/{id}` | Delete address |
| `POST` | `/create` | Create order from cart |
| `GET` | `/` | List own orders |
| `GET` | `/{id}` | Order detail |

**Create order** body:

```json
{
  "address_id": 1,
  "payment_method": "razorpay",
  "notes": "optional"
}
```

**Create order flow** (`orders_services.create_order_service`):

1. Validate address belongs to user.
2. Load server cart + products; validate active status and stock.
3. Compute total from `snap_price × quantity`.
4. Insert `orders` (`status: pending`) + `order_items`.
5. Create admin **notification** (`New order ORD-xxx placed`).
6. Clear cart items (cart row remains).

Stock is **not** deducted until payment confirms the order (see [Payments](#payments)).

### Admin (`require_admin`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/admin/all` | Paginated all orders |
| `GET` | `/admin/{id}` | Order detail + payment status |
| `PATCH` | `/{id}/status` | Update status (state machine) |
| `POST` | `/{id}/send-confirmation` | Email customer + set `shipped` |

### Delivery agent (`require_delivery_agent`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/delivery` | List orders (`?status=shipped` default) |
| `GET` | `/delivery/{id}` | Order detail |
| `PATCH` | `/{id}/delivery-status` | Mark `delivered` or `cancelled` (proof required for cancel) |

---

## Checkout (frontend)

1. Customer selects or creates address (TanStack Form + Zod validation).
2. Chooses **Razorpay** or **COD**.
3. `POST /orders/create` → order in `pending`.
4. Payment step runs (see [Payments](#payments)).
5. On success, local cart cleared and user redirected to `/orders/{id}`.

---

# Payments

Payments confirm a `pending` order and move it to `confirmed` (except Razorpay abandon, which leaves the order pending).

---

## Setup

### 1. Razorpay account

1. Sign up at [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Use **Test mode** keys for development.
3. Add keys to env files (see [Environment variables](#environment-variables)):

| Variable | Where |
|----------|--------|
| `RAZORPAY_KEY_ID` | `backend/.env` |
| `RAZORPAY_KEY_SECRET` | `backend/.env` (server only — never expose to frontend) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | `frontend/.env.local` (same Key ID as backend) |

4. Restart backend and frontend after changing env vars.

### 2. Database

Table **`payments`** (one row per order, unique `order_id`) is created on backend startup alongside orders.

### 3. SMTP (optional but required for ship emails)

Order **dispatch email** (when admin marks shipped) uses `fastapi-mail` and the `MAIL_*` variables in `backend/.env`. Without valid SMTP, ship confirmation may fail when calling `POST /orders/{id}/send-confirmation`.


### 4. Key backend files

```
backend/app/payment/
  models/payment_models.py
  services/payment_services.py    # Razorpay client, verify signature, COD
  routes/payment_routes.py
```

### 5. Key frontend files

```
frontend/app/(public)/checkout/page.tsx       # Opens Razorpay modal
frontend/api-server/services/payment-services.ts
```

---

## Payment methods

| Method | Flow |
|--------|------|
| **Razorpay** | Create order → `POST /payments/create-order` → Razorpay modal → `POST /payments/verify` |
| **COD** | Create order → `POST /payments/cod` → order `confirmed`, payment `pending` |

---

## Backend payments API

Base path: `{BACKEND_BASE_URL}/payments`.

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/create-order` | User | Create Razorpay order + `payments` row |
| `POST` | `/verify` | Public | Verify signature; set payment `paid`, order `confirmed` |
| `POST` | `/cod` | User | COD record; order → `confirmed` |
| `GET` | `/status/{order_id}` | User | Payment status for own order |
| `GET` | `/admin/status/{order_id}` | Admin | Payment status (admin) |

### Razorpay verify body

```json
{
  "razorpay_order_id": "...",
  "razorpay_payment_id": "...",
  "razorpay_signature": "..."
}
```

Verification uses HMAC-SHA256 with `RAZORPAY_KEY_SECRET`. On success:

- `payments.status` → `paid`
- `orders.status` → `confirmed` (if still `pending`)
- Product **stock deducted**

If the customer closes the Razorpay modal without paying, the order stays **`pending`** and stock is unchanged.

---

# Notifications

In-app notifications alert **admins** when a new order is placed. They appear in the bell icon on the admin header — separate from customer **email** on ship.

---

## Setup

### 1. Database

Table **`notifications`** is created automatically on backend startup (`Notification` model).

| Column | Description |
|--------|-------------|
| `message` | Display text |
| `type` | `order` or `subscriber` (enum) |
| `reference_id` | Linked entity (e.g. `order.id`) |
| `is_read` | Unread until dismissed |

### 2. No extra env vars

Notifications use the existing backend DB and admin JWT auth. No third-party API keys.

### 3. Key backend files

```
backend/app/notification/
  models/notification_models.py
  services/notification_services.py
  repositories/notification_repositories.py
  routes/notification_routes.py
```

### 4. Key frontend files

```
frontend/components/admin/notification-sheet.tsx   # Bell + sheet UI
frontend/components/admin/admin-header.tsx
frontend/api-server/hooks/notification-hooks.ts
frontend/api-server/services/notification-services.ts
frontend/lib/notification-sync.ts                  # Cross-tab refresh after new order
```

---

## When notifications are created

Currently **one trigger**:

| Event | Message | Type |
|-------|---------|------|
| Customer places order | `New order {order_number} placed` | `order` |

Created in `orders_services.create_order_service` via `create_notification_service`.

`NotificationType.SUBSCRIBER` exists in the schema but is **not wired** to any create call yet.

---

## Backend notifications API

Base path: `{BACKEND_BASE_URL}/notifications`. **Admin only.**

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | List **unread** notifications + `unread_count` |
| `PUT` | `/{id}/read` | Mark one as read |
| `PUT` | `/read-all` | Mark all as read |

### Response shape

```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": 1,
        "message": "New order ORD-260612143022 placed",
        "type": "order",
        "reference_id": 5,
        "created_at": "2026-06-12T14:30:22+00:00"
      }
    ],
    "unread_count": 1
  }
}
```

---

## Frontend behavior

- Admin header loads notifications with React Query (`useGetNotifications`).
- After checkout creates an order, `useCreateOrder` calls `refetchNotifications` and `notifyNotificationsChanged()` so other admin tabs refresh.
- There is **no WebSocket** — admins see new alerts when the query refetches (open bell, focus tab, or after placing a test order).

---

## Orders + payments + notifications — quick test checklist

1. Configure `RAZORPAY_*` and `NEXT_PUBLIC_RAZORPAY_KEY_ID` (or use COD only).
2. Start backend + frontend; log in as **customer**.
3. Add items to cart → checkout → add address → place order.
4. Complete Razorpay test payment or choose COD.
5. Log in as **admin** → bell should show “New order … placed”.
6. Admin: mark packed → mark shipped (requires valid `MAIL_*` for email).
7. Log in as **delivery_agent** → see order under “Out for delivery” → mark delivered.

---
