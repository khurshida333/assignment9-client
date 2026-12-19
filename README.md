# GearGrid — Equipment Rental Platform (Client)

GearGrid is a role-based equipment rental marketplace front end built as a **Next.js App Router** application. It lets visitors browse and filter approved equipment, lets customers book via Stripe Checkout, favorite gear, and apply to become an Owner, gives Owners listing/rental management and analytics, and gives Admins approval, user-role, and marketplace analytics controls.

This README documents the `client/` package. The client does **not** contain the equipment/booking/favorites/admin REST API; it consumes a separate API reachable at `NEXT_PUBLIC_API_URL` (default `http://localhost:5000/api`). In this workspace that companion API lives in `../server` (Express), but it is a separate app.

---

## 1. Overview & Tech Stack

| Area | Technology | Evidence in repo |
| --- | --- | --- |
| Framework | Next.js `16.5.1` (App Router), React `19.3.1`, React DOM `19.3.1` | `package.json` |
| Language | TypeScript `^5` with `strict: true`, `noEmit: true`, `@/*` alias → `./src/*` | `tsconfig.json` |
| Styling | Tailwind CSS `4.3.3` with `@tailwindcss/turbopack` loader, custom CSS variables, class-based dark mode (`.dark`) | `package.json`, `next.config.ts`, `src/app/globals.css` |
| UI libraries | `lucide-react` `^1.91.0` icons, `sonner` `^2.0.8` toasts, `next/font` (Geist & Geist Mono), `next/image` | `package.json`, `src/app/layout.tsx` |
| Auth client | `better-auth` `^1.7.30` (`better-auth/react` client, `inferAdditionalFields`, MongoDB adapter on the server side) | `src/lib/auth.ts`, `src/lib/auth-client.ts` |
| API auth | `jsonwebtoken` `^9.0.3` — Next.js route handler signs a 2-hour JWT that is attached as `Authorization: Bearer <token>` to backend API calls | `src/app/api/auth/token/route.ts`, `src/lib/api-client.ts` |
| Database (Better Auth) | `mongodb` `^7.10.0` via Better Auth's MongoDB adapter; database name hard-coded as `equipment-rental-platform-db` | `src/lib/auth.ts` |
| Animation | `framer-motion` `^15.0.2` (home hero, featured cards, category cards) | `src/components/home/HomeSections.tsx` |
| Charting | **No chart library installed.** The monthly revenue chart is a hand-built CSS bar chart driven by `monthlySeries` data. | `src/app/(private)/dashboard/page.tsx` |
| Image uploads | Direct browser uploads to imgbb REST API (`https://api.imgbb.com/1/upload?key=...`) | `src/lib/auth-helpers.ts` |
| Payments | Stripe Checkout hosted redirect initiated by the backend (`checkoutUrl`); no Stripe SDK on the client | `src/components/equipment/BookingModal.tsx` |
| Deployment target | **No explicit deployment config** (`vercel.json`, Dockerfile, etc.) is checked in. The stock setup and `.gitignore` (`.vercel`) point to Vercel, but any Node.js host that can run `next build` / `next start` works. | `next.config.ts`, `.gitignore` |

### Notable Next.js configuration (`next.config.ts`)

- `cacheComponents: true` and `partialPrefetching: true` (Next.js 16 cache/prefetch features; `Footer` uses `"use cache"` + `cacheLife("days")`).
- `images.unoptimized: true` with `remotePatterns` allowing any `https://**` host (required for imgbb/Unsplash/arbitrary listing image URLs).
- `turbopack.rules` loads `*.css` through `@tailwindcss/turbopack`.

---

## 2. Folder & Route Structure

```text
client/
├── public/                         # Default starter SVGs (file, globe, next, vercel, window)
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout: metadata, Geist fonts, dark-mode init script, Sonner Toaster
│   │   ├── loading.tsx             # Global loading spinner
│   │   ├── error.tsx               # Client error boundary with "Try Again"
│   │   ├── not-found.tsx           # Custom 404
│   │   ├── globals.css             # Tailwind import, dark variant, theme tokens
│   │   ├── favicon.ico
│   │   ├── api/
│   │   │   └── auth/
│   │   │       ├── [...all]/route.ts   # Better Auth GET/POST handler
│   │   │       └── token/route.ts      # GET: mints 2h JWT for API calls
│   │   ├── (public)/               # Public route group (URL segment omitted)
│   │   │   ├── layout.tsx          # Navbar + main + Footer
│   │   │   ├── page.tsx            # /
│   │   │   ├── equipment/page.tsx  # /equipment
│   │   │   ├── login/page.tsx      # /login
│   │   │   └── register/page.tsx   # /register
│   │   └── (private)/              # Auth-required pages (URL segment omitted; no group layout)
│   │       ├── equipment/[id]/page.tsx      # /equipment/[id]
│   │       ├── payment/success/page.tsx     # /payment/success
│   │       └── dashboard/
│   │           ├── layout.tsx               # requireSession() guard + navbar + role-filtered sidebar
│   │           ├── page.tsx                 # /dashboard (role-aware overview)
│   │           ├── DashboardSidebarNav.tsx  # Unused duplicate sidebar component (see Notes)
│   │           ├── profile/page.tsx
│   │           ├── become-owner/page.tsx
│   │           ├── customer/
│   │           │   ├── rentals/page.tsx
│   │           │   └── favorites/page.tsx
│   │           ├── owner/
│   │           │   ├── add-equipment/page.tsx
│   │           │   ├── my-equipment/page.tsx
│   │           │   └── rentals/page.tsx
│   │           └── admin/
│   │               ├── role-requests/page.tsx
│   │               ├── users/page.tsx
│   │               ├── equipment/page.tsx
│   │               └── rentals/page.tsx
│   ├── components/
│   │   ├── auth/
│   │   │   └── GoogleSignInButton.tsx
│   │   ├── equipment/
│   │   │   ├── EquipmentExplorer.tsx   # Catalog filters/sort/pagination (client)
│   │   │   ├── EquipmentCard.tsx       # Catalog card
│   │   │   ├── EquipmentDetailView.tsx # Detail layout, favorite + booking actions
│   │   │   └── BookingModal.tsx        # Dates/qty form → Stripe Checkout redirect
│   │   ├── home/
│   │   │   └── HomeSections.tsx        # All landing-page sections
│   │   └── layout/
│   │       ├── Navbar.tsx              # Session-aware nav, mobile menu, logout, ThemeToggle
│   │       ├── Footer.tsx              # Links + cached copyright year
│   │       └── ThemeToggle.tsx         # localStorage key "geargrid-theme"
│   ├── lib/
│   │   ├── api-client.ts       # apiFetch<T>() with optional Bearer auth
│   │   ├── auth.ts             # Better Auth server config (Mongo adapter, email/password, Google)
│   │   ├── auth-client.ts      # Better Auth browser client
│   │   ├── auth-helpers.ts     # Password policy validator + imgbb uploader
│   │   └── session.ts          # getServerSession(), requireSession(allowedRoles?)
│   └── types/
│       ├── equipment.ts        # EquipmentItem, RentalType
│       └── role-request.ts     # RoleRequestItem, RoleRequestStatus
├── .env.local                  # Local secrets (gitignored by `.env*`)
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
└── package.json
```

### Route map

| URL | File | Access | Notes |
| --- | --- | --- | --- |
| `/` | `src/app/(public)/page.tsx` | Public | Server-fetches featured equipment, renders `HomeSections` |
| `/equipment` | `src/app/(public)/equipment/page.tsx` | Public | Server-fetches initial page from query `searchParams`, renders `EquipmentExplorer` |
| `/login` | `src/app/(public)/login/page.tsx` | Public | Email/password + Google sign-in, honors `?callbackUrl=` |
| `/register` | `src/app/(public)/register/page.tsx` | Public | Account creation + optional avatar upload, honors `?callbackUrl=` |
| `/equipment/[id]` | `src/app/(private)/equipment/[id]/page.tsx` | Requires session | Calls `requireSession()`, signs a JWT server-side, fetches detail API; 404 if API fails/empty |
| `/payment/success` | `src/app/(private)/payment/success/page.tsx` | Client page, no server guard | Reads `?session_id=`, confirms payment via authenticated API |
| `/dashboard` | `src/app/(private)/dashboard/page.tsx` | Requires session | Role-aware overview (customer links / owner KPIs / admin KPIs) |
| `/dashboard/profile` | `src/app/(private)/dashboard/profile/page.tsx` | Requires session | All roles |
| `/dashboard/become-owner` | `src/app/(private)/dashboard/become-owner/page.tsx` | Requires session; sidebar link shown only for `customer` | Role request status + form/resubmission |
| `/dashboard/customer/rentals` | `src/app/(private)/dashboard/customer/rentals/page.tsx` | Requires session; sidebar roles `customer`, `admin` | Paginated rental history |
| `/dashboard/customer/favorites` | `src/app/(private)/dashboard/customer/favorites/page.tsx` | Requires session; sidebar roles `customer`, `admin` | Saved favorites list/remove |
| `/dashboard/owner/add-equipment` | `src/app/(private)/dashboard/owner/add-equipment/page.tsx` | Requires session; sidebar roles `owner`, `admin` | New listing (pending admin approval) |
| `/dashboard/owner/my-equipment` | `src/app/(private)/dashboard/owner/my-equipment/page.tsx` | Requires session; sidebar roles `owner`, `admin` | Edit/delete listings |
| `/dashboard/owner/rentals` | `src/app/(private)/dashboard/owner/rentals/page.tsx` | Requires session; sidebar roles `owner`, `admin` | Bookings on owner's listings |
| `/dashboard/admin/role-requests` | `src/app/(private)/dashboard/admin/role-requests/page.tsx` | Requires session; sidebar role `admin` | Approve / request info / reject |
| `/dashboard/admin/users` | `src/app/(private)/dashboard/admin/users/page.tsx` | Requires session; sidebar role `admin` | List users, change roles |
| `/dashboard/admin/equipment` | `src/app/(private)/dashboard/admin/equipment/page.tsx` | Requires session; sidebar role `admin` | Approve / reject / delete listings |
| `/dashboard/admin/rentals` | `src/app/(private)/dashboard/admin/rentals/page.tsx` | Requires session; sidebar role `admin` | Update booking lifecycle status |

> `(public)` and `(private)` are Next.js route groups and do not appear in the URL. `(public)` has its own layout (Navbar + Footer). `(private)` has no layout of its own; the dashboard subtree is guarded by `dashboard/layout.tsx`, and `/equipment/[id]` calls `requireSession()` directly. There is no `middleware.ts`.

### API route handlers (Next.js server)

| Method & path | File | Behavior |
| --- | --- | --- |
| `GET`, `POST` `/api/auth/[...all]` | `src/app/api/auth/[...all]/route.ts` | Delegates all Better Auth routes via `toNextJsHandler(auth)` |
| `GET` `/api/auth/token` | `src/app/api/auth/token/route.ts` | Reads server session; returns `{ token, role }`. JWT payload is `{ sub: user.id, email, role }` (role lowercased), signed with `JWT_SECRET`, `expiresIn: "2h"`. Returns `401` when unauthenticated, `500` when `JWT_SECRET` is missing or signing fails. |

### Backend REST endpoints consumed (external API)

All paths below are appended to `NEXT_PUBLIC_API_URL` by `apiFetch` (or direct `fetch` in server components). Authenticated requests include the Bearer JWT from `/api/auth/token`.

| Method | Path | Auth | Used by |
| --- | --- | --- | --- |
| `GET` | `/equipment/featured` | No | Home page server component |
| `GET` | `/equipment?search=&location=&category=&rentalType=&minPrice=&maxPrice=&available=&sort=&page=&limit=` | No | Catalog page (SSR) and `EquipmentExplorer` (client, debounced 250 ms) |
| `GET` | `/equipment/:id` | Bearer (server-signed) | Equipment detail server component |
| `POST` | `/equipment` | Bearer | Add equipment |
| `PATCH` | `/equipment/:id` | Bearer | Edit equipment (owner/admin) |
| `DELETE` | `/equipment/:id` | Bearer | Delete equipment (owner/admin) |
| `POST` | `/bookings/checkout-session` | Bearer | `BookingModal` → returns `{ checkoutUrl }` |
| `POST` | `/bookings/confirm-payment` | Bearer | Payment success page (`{ sessionId }`) |
| `GET` | `/favorites` | Bearer | Favorites page |
| `POST` | `/favorites` | Bearer | Add favorite from detail page (`{ equipmentId }`) |
| `DELETE` | `/favorites/:equipmentId` | Bearer | Remove favorite |
| `GET`, `PATCH` | `/dashboard/profile` | Bearer | Profile page |
| `GET` | `/dashboard/customer/rentals?page=&limit=` | Bearer | Customer rentals (`limit=8`) |
| `GET` | `/dashboard/owner/equipment` | Bearer | My Equipment |
| `GET` | `/dashboard/owner/rentals` | Bearer | Owner rentals |
| `GET` | `/dashboard/owner/analytics` | Bearer | Owner overview KPIs + monthly series |
| `GET` | `/dashboard/admin/analytics` | Bearer | Admin overview KPIs + monthly series |
| `GET` | `/role-requests/me` | Bearer | Become Owner status |
| `POST` | `/role-requests` | Bearer | Submit new Owner request |
| `PATCH` | `/role-requests/me/:id` | Bearer | Resubmit when status is `needs_info` |
| `GET` | `/role-requests?status=` | Bearer | Admin role-requests list |
| `PATCH` | `/role-requests/:id/review` | Bearer | Admin review (`{ action, adminNote }`) |
| `GET` | `/dashboard/admin/users` | Bearer | Admin users list |
| `PATCH` | `/dashboard/admin/users/:userId/role` | Bearer | Admin change user role (`{ role }`) |
| `GET` | `/dashboard/admin/equipment` | Bearer | Admin equipment list |
| `PATCH` | `/dashboard/admin/equipment/:id/approval` | Bearer | Admin approve/reject (`{ status }`) |
| `GET` | `/dashboard/admin/rentals` | Bearer | Admin rentals list |
| `PATCH` | `/dashboard/admin/rentals/:id/status` | Bearer | Admin set booking status (`{ bookingStatus }`) |

> These endpoints were verified against the sibling `../server/src/routes/*.ts` in this workspace. They are **not** implemented inside `client/`; if `NEXT_PUBLIC_API_URL` is unreachable, the UI shows toasts/empty states.

---

## 3. Features by Role

### Public marketplace

**Home page (`/`)** — `src/components/home/HomeSections.tsx`:
1. **Hero banner** with Framer Motion entrance animation, CTA buttons to `/equipment` and `/register`.
2. **Featured Equipment** — server-fetched from `GET /equipment/featured` (`cache: "no-store"`); shows up to two lines of description, location, stock badge (`N Available` / `Out of Stock`), price / rental type, and a `View Details` button. Empty state explains no approved equipment exists yet.
3. **Browse by Category** (section `#categories`) — six static categories: Construction Equipment, Photography Equipment, Vehicles & Transportation, Agriculture Equipment, Electronics, Event Equipment. Each links to `/equipment?category=<name>`.
4. **Why Choose GearGrid** (section `#why-choose-us`) — four static value props.
5. **How It Works** (section `#how-it-works`) — three static steps: find/filter, book via Stripe, track rental.
6. **Customer Reviews** — four static hard-coded testimonials with star ratings.
7. **Owner CTA** — label/link depends on session: logged out → `/login?callbackUrl=/dashboard/become-owner`; customer → `/dashboard/become-owner`; owner/admin → `/dashboard`.

**Catalog (`/equipment`)** — `EquipmentExplorer.tsx`:
- Server component reads URL `searchParams` and pre-fetches `GET /equipment?page=1&limit=9` (defaults `page=1`, `limit=9`), passing `initialItems` / `initialPagination` to the client component.
- Client filters (debounced 250 ms, `AbortController` on cleanup, URL synced with `router.replace`):
  - text search (`search`), location (`location`)
  - category dropdown (All + the six categories)
  - rental type (`Daily`, `Weekly`, `Monthly`)
  - min price / max price
  - availability (`true` = Available Only, `false` = Unavailable)
  - sort: `newest` (default, omitted from query), `price_asc`, `price_desc`
- Results grid uses `EquipmentCard` (image, category chip, location, availability, name, description, price/type, `View Details`).
- Pagination controls shown when `totalPages > 1`; `Showing X of Y items` header; loading skeletons and error/no-results states.

**Equipment details (`/equipment/[id]`)** — `EquipmentDetailView.tsx`:
- Requires a session (page calls `requireSession()`), then fetches `GET /equipment/:id` with a server-signed Bearer JWT and calls `notFound()` if the response is non-OK or has no `data`.
- Displays large image with `Full Frame` / `Fill Frame` toggle, category chip, location, name, description, price / rental type, available quantity, brand, model, condition, owner name, and rental terms.
- **Book Now** opens `BookingModal` (disabled when `availableQuantity <= 0`).
- **Add to Favorites** posts `{ equipmentId }` to `POST /favorites` with auth.
- Both `HomeSections` and `EquipmentCard` send guests who click `View Details` to `/login?callbackUrl=/equipment/<id>`.

**Booking flow** — `BookingModal.tsx` + `/payment/success`:
- Form fields: start date, end date, quantity (capped at available stock), contact number, delivery address, notes.
- Client-side estimate: `diffDays` rounded up (min 1); `Weekly` divides by 7, `Monthly` by 30, `Daily` uses days; multiplied by price and clamped quantity. The UI labels this "Estimated Total (verified on server)".
- Submits `POST /bookings/checkout-session` with auth; on success redirects the browser (`window.location.href`) to the returned `checkoutUrl` (hosted Stripe Checkout). If no `checkoutUrl`, shows the API message as an error toast.
- `/payment/success?session_id=...` automatically calls `POST /bookings/confirm-payment` with `{ sessionId }` and auth, then shows the returned message (or error). Without `session_id` it displays "Missing Stripe session ID." and does not call the API. Links provided to `/dashboard/customer/rentals` and `/equipment`.

### Authentication & session flow

**Server config — `src/lib/auth.ts`**
- Better Auth with `mongodbAdapter(db, { client })` using `MONGODB_URI`; database name is hard-coded to `equipment-rental-platform-db`. Module throws at load if `MONGODB_URI` is missing.
- Email/password enabled, `requireEmailVerification: false`.
- Google social provider using `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.
- Additional user fields: `role` (allowed `customer` / `owner` / `admin`, default `customer`, `input: false` so users cannot set it themselves), `phone` (optional), `address` (optional).
- `nextCookies()` plugin for Next.js cookie handling. Mongo client promise cached on `globalThis._mongoClientPromise` in non-production (`NODE_ENV !== "production"`).

**Client config — `src/lib/auth-client.ts`**
- `createAuthClient` with `baseURL: NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"` and `inferAdditionalFields<typeof auth>()` plugin.

**Login (`/login`)**
- Email/password via `authClient.signIn.email({ email, password })`; toasts error/success.
- Google via `GoogleSignInButton` → `authClient.signIn.social({ provider: "google", callbackURL })`.
- `callbackUrl` comes from `?callbackUrl=`; defaults to `/dashboard` and is only accepted if it starts with `/` (otherwise falls back to `/dashboard`).
- On success, performs a full navigation: `window.location.href = callbackUrl`.

**Register (`/register`)**
- Fields: full name, email, password, profile photo URL or file upload, optional phone, optional address.
- Password rules validated client-side by `validatePassword`: at least 6 characters, at least one uppercase letter, at least one lowercase letter.
- Photo upload uses imgbb via `uploadImageToImgbb` (`NEXT_PUBLIC_IMGBB_API_KEY`).
- Calls `authClient.signUp.email({ name, email, password, image?, phone?, address? })`.
- Same `callbackUrl` validation; on success full navigation to `callbackUrl`.

**Logout**
- Navbar calls `authClient.signOut()`, shows "Logged out" toast, and does `window.location.replace("/")` (full navigation so server session state is in sync).

**Session helpers & API auth**
- `getServerSession()` (`src/lib/session.ts`): `auth.api.getSession({ headers: await headers() })`.
- `requireSession(allowedRoles?)`: redirects to `/login` when no user; redirects to `/dashboard` when a role filter is given and doesn't match; returns `{ session, role }` (role defaults to `customer`).
- `apiFetch<T>(path, { auth?, ...init })`: defaults base URL to `http://localhost:5000/api`; sets JSON `Content-Type` unless body is `FormData`; when `auth: true` fetches `/api/auth/token` (`cache: "no-store"`), throws `"Authentication required"` if missing, and attaches `Authorization: Bearer <token>`; throws `Error(payload.message || "Request failed")` on non-OK responses.

**Route protection reality**
- Dashboard layout calls `requireSession()` with **no role filter**; navigation links are filtered by role, and role enforcement happens on the backend when the JWT is checked.
- Admin role also sees customer and owner nav links (see `allLinks` roles arrays in `dashboard/layout.tsx`).
- No `middleware.ts` exists; page-level checks happen in server components/layouts only.

### Customer dashboard

**Overview (`/dashboard`)**
- Fetches `/api/auth/token` to learn the role; customers get four action cards: **My Rentals**, **Saved Favorites**, **My Profile**, **Become an Owner**.

**My Rentals (`/dashboard/customer/rentals`)**
- `GET /dashboard/customer/rentals?page=<page>&limit=8` with auth.
- Table columns: Equipment (+ owner name), Rental Period, Booked Date, Qty, Total Amount, Payment (`paid` highlighted green, others amber), Status. Previous/Next pagination when `totalPages > 1`. Empty state links to `/equipment`.

**Favorites (`/dashboard/customer/favorites`)**
- `GET /favorites` with auth; entries with a null `equipmentId` (e.g., deleted listings) are filtered out client-side.
- Table: thumbnail/name + availability, category, location, rate, actions (`View Details` → `/equipment/:id`, `Remove` → `DELETE /favorites/:equipmentId` then removes from local state). Empty state links to `/equipment`.

**Profile (`/dashboard/profile`)**
- `GET /dashboard/profile` with auth; `PATCH /dashboard/profile` with `{ name, image, phone, address }` (name required; email shown read-only).
- Avatar can be typed as a URL or uploaded to imgbb; role badge shown; success/error toasts.

**Become an Owner (`/dashboard/become-owner`)**
- Loads latest request with `GET /role-requests/me`.
- Displays status badge (`pending`, `needs_info`, `approved`, `rejected`) and any `adminNote`.
- Form fields: business/fleet name, contact phone, business/pickup address, planned equipment types, additional notes (only business name, phone, address, and equipment types are `required`).
- Form is shown when there is no request, or status is `needs_info` or `rejected`.
- Submit behavior:
  - existing request with status `needs_info` → `PATCH /role-requests/me/:id` (button label "Resubmit Updated Request")
  - otherwise → `POST /role-requests` (button label "Submit Owner Request")
- If status is `approved`, shows a **Refresh & Open Owner Dashboard** button that calls `router.refresh()` then `router.push("/dashboard")`.

### Owner dashboard

**Overview analytics (`/dashboard`)**
- When role is `owner`: `GET /dashboard/owner/analytics` with auth.
- KPI cards: **Listed Equipment** (`totalListedEquipment`), **Approved Listings** (`approvedEquipment`), **Total Bookings** (`totalBookings`), **Completed Rentals** (`completedRentals`), **Total Earnings** (`totalEarnings`).
- Monthly **Rental Earnings** bar chart from `monthlySeries` (`month`, `bookings`, `revenue`); CSS/`div` bars with hover tooltip; empty state when no records. No charting dependency.

**Add Equipment (`/dashboard/owner/add-equipment`)**
- Fields: name, category (same six categories), location, rental price (must be > 0), rental type (`Daily`/`Weekly`/`Monthly`), available quantity (integer ≥ 1), condition, brand, model, image URL or imgbb file upload (required), description, rental terms (default: "Renter is responsible for safe operation, routine care, and timely return.").
- Submits `POST /equipment` with auth; payload excludes `status` (UI states new listings start as **pending** admin approval); on success resets the form, shows a toast, and navigates to `/dashboard/owner/my-equipment` + `router.refresh()`.

**My Equipment (`/dashboard/owner/my-equipment`)**
- `GET /dashboard/owner/equipment` with auth.
- Table: thumbnail/name/location, category, rate, qty, status badge (`pending` / `approved` / `rejected`), actions:
  - **Edit** opens modal; `PATCH /equipment/:id` with `{ name, location, rentalPrice, rentalType, availableQuantity, condition, description, terms }` (category, brand, model, and image are not editable here). UI toast says status is set to pending for review.
  - **Details** → `/equipment/:id`
  - **Delete** → `DELETE /equipment/:id` then removes the row.

**Owner Rentals (`/dashboard/owner/rentals`)**
- `GET /dashboard/owner/rentals` with auth.
- Table: customer (name, email, optional contact number), equipment (name + optional delivery address), rental period, qty, total amount, payment status, booking status.

### Admin dashboard

**Overview analytics (`/dashboard`)**
- When role is `admin`: `GET /dashboard/admin/analytics` with auth.
- KPI cards: **Total Users**, **Total Equipment**, **Total Bookings**, **Pending Approvals**, **Completed Rentals**, **Total Revenue**.
- Monthly **Platform Revenue** bar chart from `monthlySeries` (`month`, `bookings`, `revenue`).

**Role Requests (`/dashboard/admin/role-requests`)**
- `GET /role-requests?status=<filter>` with auth; filter buttons: All, Pending, Needs Info, Approved, Rejected.
- Each card shows user name/email, business name, phone, address, equipment types, optional notes, status, and an admin note input.
- Actions call `PATCH /role-requests/:id/review` with `{ action, adminNote }` where `action` is `approve`, `request_info`, or `reject`. `request_info` requires a non-empty admin note client-side. After success the list is re-fetched using the active filter.

**Users (`/dashboard/admin/users`)**
- `GET /dashboard/admin/users` with auth.
- Table: user name, email, current role badge, joined date, and a role dropdown (`customer` / `owner` / `admin`) that calls `PATCH /dashboard/admin/users/:userId/role` (uses `user.id || user._id`) with `{ role }` and updates the row optimistically.

**Equipment Approval (`/dashboard/admin/equipment`)**
- `GET /dashboard/admin/equipment` with auth.
- Table: equipment image/name/category/location, owner name/email, price, status badge, actions: **Approve** / **Reject** (`PATCH /dashboard/admin/equipment/:id/approval` with `{ status: "approved" | "rejected" }`), **Details** link, **Delete** (`DELETE /equipment/:id`).

**All Rentals (`/dashboard/admin/rentals`)**
- `GET /dashboard/admin/rentals` with auth.
- Table: customer (name/email), owner (name/email), equipment (+ qty), period, total, payment status, booking status dropdown (`pending`, `confirmed`, `completed`, `cancelled`) calling `PATCH /dashboard/admin/rentals/:id/status` with `{ bookingStatus }`.

---

## 4. Environment Variables

Placeholders only — never commit real credentials. `.gitignore` ignores `.env*`.

### Client-exposed (`NEXT_PUBLIC_*`)

| Variable | Referenced in | Default / behavior | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | `src/lib/auth-client.ts` | Fallback `http://localhost:3000` | Base URL for the Better Auth browser client. Should match the site origin. |
| `NEXT_PUBLIC_API_URL` | `src/lib/api-client.ts`, `src/app/(public)/page.tsx`, `src/app/(public)/equipment/page.tsx`, `src/app/(private)/equipment/[id]/page.tsx`, `src/components/equipment/EquipmentExplorer.tsx` | Fallback `http://localhost:5000/api` | Base URL of the external REST API (including `/api` prefix). Also read in server components. |
| `NEXT_PUBLIC_IMGBB_API_KEY` | `src/lib/auth-helpers.ts` | No default; upload throws "Missing NEXT_PUBLIC_IMGBB_API_KEY configuration." | Browser uploads to imgbb (avatars, equipment photos). |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | **Not referenced anywhere in `src/`** (present only in local `.env.local`) | — | Apparently intended for client-side Stripe; currently unused because the app redirects to a server-created Stripe Checkout URL. |

### Server-side (Next.js server / route handlers / server components)

| Variable | Referenced in | Default / behavior | Purpose |
| --- | --- | --- | --- |
| `MONGODB_URI` | `src/lib/auth.ts` | Required; throws `Missing MONGODB_URI environment variable` at module load | MongoDB connection for Better Auth (database name hard-coded: `equipment-rental-platform-db`). |
| `GOOGLE_CLIENT_ID` | `src/lib/auth.ts` | Fallback `""` | Google OAuth client ID for Better Auth social sign-in. |
| `GOOGLE_CLIENT_SECRET` | `src/lib/auth.ts` | Fallback `""` | Google OAuth client secret. |
| `JWT_SECRET` | `src/app/api/auth/token/route.ts`, `src/app/(private)/equipment/[id]/page.tsx` | `/api/auth/token` returns `500` if missing; detail page omits Bearer header if missing | Signs the 2-hour API JWT (`sub`, `email`, `role`). Must match the backend's verification secret. |
| `BETTER_AUTH_SECRET` | Not read explicitly in `src/`; present in `.env.local` | Used by Better Auth via its conventional env lookup when `secret` is not passed to `betterAuth()` | Signing/encryption secret for Better Auth sessions. Verify it is set in production. |
| `BETTER_AUTH_URL` | Not read explicitly in `src/`; present in `.env.local` | Used by Better Auth via its conventional env lookup when `baseURL` is not passed | Base URL Better Auth uses for callbacks/URLs. Keep consistent with `NEXT_PUBLIC_APP_URL`. |
| `NODE_ENV` | `src/lib/auth.ts` | Provided by Next.js | In non-production, caches the Mongo client promise on `globalThis`. |

### Example `.env.local`

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_replace_me
NEXT_PUBLIC_IMGBB_API_KEY=replace_me

MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/
BETTER_AUTH_SECRET=replace_with_long_random_string
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=replace_me.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=replace_me
JWT_SECRET=replace_with_long_random_string
```

> **Backend counterpart (outside this package):** for the client to work end-to-end, the companion `../server` expects its own `MONGODB_URI`, `JWT_SECRET` (must equal the client's `JWT_SECRET`), `CLIENT_URL` (must include the client origin for CORS), `STRIPE_SECRET_KEY`, and optional SMTP settings (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`) / `PORT` / `JWT_EXPIRES_IN` per `../server/src/config/env.ts`.

---

## 5. Local Setup & Scripts

### Prerequisites

- Node.js and npm (a `package-lock.json` is present; no `engines` field is pinned in `package.json`).
- A reachable backend API at `NEXT_PUBLIC_API_URL` (default `http://localhost:5000/api`).
- MongoDB connection string for Better Auth (and the backend).
- Optional: Google OAuth credentials, imgbb API key.

### Install & run

```bash
npm install
# create/update .env.local using the example above
npm run dev
```

Open `http://localhost:3000`.

### Scripts (`package.json`)

| Script | Command | Notes |
| --- | --- | --- |
| `dev` | `next dev` | Local dev server on port 3000 |
| `build` | `next build` | Production build |
| `start` | `next start` | Serves the production build |
| `lint` | `eslint` | Flat config in `eslint.config.mjs` extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`, ignores `.next`, `out`, `build`, `next-env.d.ts` |

### Typecheck

There is **no `typecheck` script** in `package.json`. Run TypeScript directly:

```bash
npx tsc --noEmit
```

(`tsconfig.json` already sets `"strict": true` and `"noEmit": true`.)

### Testing

No test runner, test files, or test scripts are configured in `package.json`.

### Deployment notes

- No deployment manifest is committed (`vercel.json`, Dockerfile, etc. are absent). The stock Next.js setup targets Vercel; any Node.js runtime supporting Next.js 16 can serve `next build && next start`.
- Configure all server-side env vars on the hosting platform. `NEXT_PUBLIC_*` values are inlined at build time, so set them before `npm run build`.
- Set `NEXT_PUBLIC_APP_URL` and `BETTER_AUTH_URL` to the deployed site origin, and ensure the backend's CORS/config allows that origin.
- Set the backend URL in `NEXT_PUBLIC_API_URL` (must include `/api`), and ensure the client `JWT_SECRET` matches the backend's.
- Google OAuth: configure authorized origins/redirect URIs for the deployed domain. (Better Auth's standard callback path is `/api/auth/callback/google`, but that path is not explicitly defined in this repo — verify against the configured provider.)
- `next.config.ts` disables image optimization (`images.unoptimized: true`) and allows any `https://` image host; `cacheComponents` and `partialPrefetching` are enabled.

---

## Notes / TODOs

### Verified gaps / unused configuration

- **`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is unused.** It exists in `.env.local` but is never read in `src/`. Stripe payment happens entirely through a server-created Checkout session URL (`/bookings/checkout-session` → `checkoutUrl` redirect). Either remove the variable or wire Stripe.js if embedded checkout is intended.
- **`BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are not referenced explicitly in `src/`.** They rely on Better Auth's conventional environment variable lookup because `auth.ts` passes neither `secret` nor `baseURL`. Verify both are set in every environment; otherwise Better Auth falls back to its own defaults/warnings.
- **`DashboardSidebarNav.tsx` under `src/app/(private)/dashboard/` is unused dead code.** The dashboard layout defines its own local `DashboardSidebarNav` without icons. The separate component's `ICON_MAP` also lacks entries for the `becomeOwner` and `roleRequests` icon keys, and its `SidebarIconKey` type is narrower than the `iconKey` strings used in the layout, so it cannot be dropped in as-is.
- **Role gating is not enforced at the page level.** `requireSession(allowedRoles?)` supports role filtering, but every current call site (`dashboard/layout.tsx`, `equipment/[id]/page.tsx`) calls `requireSession()` with no roles. Unauthorized access to role-specific pages relies on:
  1. sidebar links being hidden per role, and
  2. the backend rejecting the JWT with 401/403 (surfaced as error toasts).
  Consider passing allowed roles in a `middleware.ts` or layout if hard page-level redirects are desired.
- **No `middleware.ts`** exists in `src/`, so there is no centralized auth redirect for `(private)` routes.
- **`(private)` has no layout.** `/payment/success` is not server-guarded; it relies on `apiFetch(..., { auth: true })` failing with "Authentication required" when there is no session.
- **No `typecheck` script** in `package.json` (use `npx tsc --noEmit`); no tests or test framework configured.
- **Google OAuth secret sanity check.** In the local `.env.local`, `GOOGLE_CLIENT_SECRET` has the same shape/length as the client ID rather than a typical Google client secret. Verify a valid OAuth client secret is configured before relying on Google sign-in.

### Behavior worth verifying against the backend

- **Become Owner after rejection:** the form is shown for `rejected` requests (`canShowForm` includes `rejected`), but `handleSubmit` only uses `PATCH /role-requests/me/:id` when `status === "needs_info"`; for `rejected` it falls through to `POST /role-requests`. Confirm the backend accepts a new POST after a rejection (or adjust the client to PATCH/reopen).
- **Equipment edit side effects:** the edit modal sends `PATCH /equipment/:id` without category, brand, model, or image, and the UI toast says status is set to pending for review. Verify the backend preserves omitted fields and resets status as advertised.
- **Owner "Add Equipment" success toast** states "Status is pending admin approval" and the payload omits `status`; confirm the backend forces `pending` rather than trusting client data.
- **Booking validation:** date ordering (`endDate >= startDate`) and maximum-quantity rules are only partially enforced client-side (`min`/`max` attrs and clamping for the estimate); server validation is the source of truth. Weekly/Monthly estimates use simple `/7` and `/30` ceil division — confirm this matches backend pricing.
- **Dashboard analytics shape:** `monthlySeries` points are rendered assuming `month` is a display-ready label and `revenue`/`bookings` are numbers; the interface types are optional for several KPI fields (`completedRentals` is required). Confirm API response types.
- **Favorites for non-customers:** the detail page always shows "Add to Favorites" and "Book Now". The backend restricts favorites/bookings to customer/admin or customer roles; owners clicking these actions will see an error toast.

### Data / asset notes

- Home page sections (categories, "Why Choose Us", "How It Works", reviews) are static constants in `HomeSections.tsx`; the hero image is a remote Unsplash URL.
- Footer "Follow Us" contains a single placeholder link to `https://x.com`.
- `.env.local` is present in the working tree and contains live-looking credentials (MongoDB URI, JWT/Auth secrets, stripe test publishable key, imgbb key, Google credentials). It is gitignored via `.env*`; rotate/restrict these values as appropriate and never commit them.
- An uncommitted local modification exists in `src/components/equipment/EquipmentDetailView.tsx` — review before committing.
