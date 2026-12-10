# SmartDine Architecture (Modular Monolith SaaS)

## 1. Architectural Style
SmartDine is structured as a **modular monolithic MERN application**. All restaurant domains live in isolated modules inside a single deployable backend (`server/src/modules/*`) and a feature-based React frontend (`client/src/features/*`). This keeps solo development fast while maintaining strict domain boundaries.

## 2. Multi-Tenant Data Isolation Strategy
- **Tenant Model**: Every onboarded restaurant is a `Restaurant` tenant with a unique `_id` and URL-safe `slug`.
- **Shared Database, Strict `restaurantId` Scoping**:
  - Every tenant-owned MongoDB collection (`User`/staff, `MenuCategory`, `MenuItem`, `Table`, `Order`, `WaiterCall`, `Bill`, `InventoryItem`, `Subscription`) MUST include an indexed `restaurantId: ObjectId` field referencing `Restaurant`.
  - **Authenticated Staff/Owner Requests**: `restaurantId` is resolved strictly from the verified JWT payload / authenticated user record — never trusted from request body or query params.
  - **Public Customer QR Requests**: `restaurantId` and `tableId` are resolved from the scanned QR token/table slug on the server and validated against an active restaurant & active table before serving menus or creating orders.
  - **Compound Unique Indexes**: Uniqueness constraints (e.g., table numbers, category names, staff emails per restaurant if scoped) use compound indexes prefixed with `restaurantId`.
- **Real-Time Socket.IO Isolation**:
  - Socket namespaces/rooms are strictly scoped by tenant:
    - `restaurant:<restaurantId>:kitchen` (Kitchen Display System)
    - `restaurant:<restaurantId>:waiter` (Waiter alerts & calls)
    - `restaurant:<restaurantId>:dashboard` (Owner live updates)
    - `restaurant:<restaurantId>:order:<orderId>` (Live customer order tracking)

## 3. Role-Based Access Control (RBAC)
Implemented roles (Phase 2):
- `owner` (Full access to their own restaurant settings, menu, tables, staff, billing, inventory, reports, subscription)
- `admin` (Operational & staff administration within their restaurant; cannot modify/create owners or other admins)
- `kitchen_staff` (Kitchen Display System: view incoming orders, update preparation statuses)
- `waiter` (Table service, waiter calls, order intake)
- `cashier` (Cash billing, receipts, and payment settlement)

## 4. Folder Structure
```text
SmartDine/
├── client/                  # React + Vite + Tailwind CSS
│   └── src/
│       ├── app/             # App shell, routing
│       ├── components/      # Reusable UI & layout components
│       ├── context/         # Auth, Socket, Cart providers
│       ├── features/        # Feature-sliced domain modules
│       ├── pages/           # Top-level route pages
│       └── services/        # HTTP API & Socket.IO clients
├── server/                  # Node.js + Express + Mongoose + Socket.IO
│   └── src/
│       ├── config/          # Environment, MongoDB, Socket.IO, Cloudinary
│       ├── middleware/      # Auth, RBAC, tenant isolation, error handling
│       ├── modules/         # Domain modules (model, service, controller, routes)
│       ├── routes/          # API v1 router aggregation & healthcheck
│       └── utils/           # AppError, ApiResponse, asyncHandler
└── docs/                    # Architecture & development checklist
```
