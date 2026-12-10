# SmartDine

Multi-tenant QR-based Smart Restaurant Management SaaS built with the MERN stack (MongoDB, Express.js, React, Node.js) + Socket.IO + Tailwind CSS.

## Prerequisites
- Node.js v20+ (tested on Node v24)
- MongoDB (local MongoDB instance or MongoDB Atlas connection string)

## Quick Start (Phase 1)

1. Configure environment variables:
   - Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and `JWT_SECRET`.
   - Copy `client/.env.example` to `client/.env` if overriding defaults.

2. Install dependencies:
   ```bash
   npm run install:all
   ```

3. Run development servers:
   ```bash
   npm run dev
   ```
   - Backend API & Socket.IO: `http://localhost:5000`
   - Health check: `http://localhost:5000/api/v1/health`
   - Frontend (Vite): `http://localhost:5173`

## Documentation
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Development Checklist](docs/CHECKLIST.md)
