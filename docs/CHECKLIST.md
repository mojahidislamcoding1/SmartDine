# SmartDine Development Checklist

## Phase 1: Architecture & Project Setup
- [x] Analyze requirements and define modular monolith multi-tenant architecture (`docs/ARCHITECTURE.md`)
- [x] Create root workspace, `.gitignore`, and project folder structure (`server/` & `client/`)
- [x] Initialize Node.js + Express + Mongoose + Socket.IO backend with environment validation and centralized error handling
- [x] Configure MongoDB connection handler (`server/src/config/db.js`) and `/api/v1/health` diagnostic endpoint
- [x] Initialize React + Vite + Tailwind CSS frontend with API proxy and live backend status verification
- [x] Verify Phase 1 setup (dependency installation, server health test, client production build)

## Phase 2: Multi-Tenant Auth, Restaurant Onboarding & RBAC
- [x] `Restaurant` tenant model and onboarding registration service
- [x] `User` (staff/owner) model with `restaurantId` scoping, compound unique index, and bcrypt hashing
- [x] JWT authentication (`signAccessToken`/`verifyAccessToken`) + `authenticate` middleware
- [x] `requireTenantContext` middleware & `withTenant` helper enforcing `restaurantId` isolation
- [x] Role-based access control (`authorizeRoles`) for Owner, Admin, Kitchen Staff, Waiter, Cashier
- [x] Staff management CRUD + Restaurant profile APIs with Zod input validation
- [x] Auth, Staff Management, Restaurant Settings, and role-protected frontend routes
- [x] Run and verify Phase 2 automated tests & frontend build

## Phase 3: Menu Management & Cloudinary Image Uploads
- [ ] `MenuCategory` and `MenuItem` models (scoped by `restaurantId`, dynamic pricing/availability)
- [ ] Cloudinary upload configuration and image upload middleware/utility
- [ ] Menu CRUD API endpoints with tenant + role enforcement
- [ ] Owner/Manager Menu Management UI

## Phase 4: Tables & Unique QR Code Generation
- [ ] `Table` model (`restaurantId`, table number, capacity, unique QR token/URL, active status)
- [ ] QR code generation (printable PNG/SVG data URLs per table)
- [ ] Table management UI with QR preview & download

## Phase 5: Public QR Menu, Customer Cart & Ordering
- [ ] Public tenant-resolved menu & table verification endpoints (by restaurant slug + table QR token)
- [ ] Customer mobile-first digital menu & persistent cart UI
- [ ] Order placement API (`Order` model with itemized snapshots, status lifecycle, `restaurantId`)

## Phase 6: Real-Time Kitchen Display & Live Order Tracking (Socket.IO)
- [ ] Tenant-scoped Socket.IO room authorization and event emitter service
- [ ] Kitchen Display System (KDS) real-time board & status updates (`pending` -> `preparing` -> `ready` -> `served`)
- [ ] Customer live order tracking page

## Phase 7: Waiter Calling System
- [ ] `WaiterCall` model & endpoints (call waiter, request bill, resolve/acknowledge)
- [ ] Real-time Socket.IO alerts to restaurant waiter room & waiter dashboard UI

## Phase 8: Billing & Cash Payments
- [ ] `Bill` / invoice model (subtotal, tax/service charge config per restaurant, discount, cash payment settlement)
- [ ] Cash payment processing & receipt view
- [ ] Table session / order settlement flow

## Phase 9: Inventory, Sales Reports & Owner Dashboard
- [ ] `InventoryItem` model with stock adjustments & low-stock alerts
- [ ] Aggregation-based sales, top-selling items, and daily/monthly reports
- [ ] Owner dashboard with real metrics

## Phase 10: SaaS Subscriptions & Hardening
- [ ] `Subscription` & plan limits enforcement (tables, menu items, staff limits per plan)
- [ ] Security audit, rate limiting, automated test suite, and deployment readiness
