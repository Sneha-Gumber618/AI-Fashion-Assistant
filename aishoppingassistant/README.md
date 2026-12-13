# ShopAI — AI-Powered Luxury Atelier & E-Commerce Platform

ShopAI is a full-stack e-commerce storefront and conversational AI shopping assistant built with React 19, Vite, Tailwind CSS, Express 5, and MongoDB/Mongoose (with resilient offline fallbacks).

---

## 🛠️ Tech Stack Overview

| # | Technology | Implementation Details |
|---|---|---|
| **1** | **MongoDB + Mongoose** | Data persistence using Mongoose Schemas & Models: `User` (unique email, saved address), `Product` (pricing, stock, embedded `reviews`), `Order` (items, total, shippingAddress, status), `ChatSession`, `ChatLog`, and `KnowledgeChunk`. Automatic seeding via `server/config/seed.js` and resilient offline fallback mode (`isDatabaseConnected()`). |
| **2** | **NodeJS + ExpressJS** | Express 5 server (`server.js`) with modular routers (`auth.routes.js`, `product.routes.js`, `review.routes.js`, `order.routes.js`, `upload.routes.js`, `chat.routes.js`), EventEmitters, centralized middleware, and global error handling. |
| **3** | **Authentication (Bcrypt + RegEx)** | 12-round `bcryptjs` password hashing and RegEx validation (`EMAIL_REGEX`, `PASSWORD_REGEX`, `NAME_REGEX`). |
| **4** | **JWT (JSON Web Tokens) & RBAC** | Stateless Bearer JWT sessions (`verifyToken`, `requireAdmin`) protecting profile, order history/detail ownership, product mutations, reviews, uploads, and admin metrics. |
| **5** | **Multer** | Multipart image uploads (`multer.config.js`) with MIME regex filtering (`jpeg|jpg|png|webp|gif`), 5MB limit, UUID filenames, and `/uploads` static serving. |
| **6** | **AI Shopping Stylist & RAG** | Server-side Gemini agent + hybrid semantic/keyword retrieval (`server/ai/`), deterministic fallback mode, LRU caching, and a unified frontend `ChatPanel` + `useChat` hook with `en-IN` Web Speech API voice input and `VITE_CHAT_MOCK=true` offline mock mode. |
| **7** | **React 19 Frontend** | Vite + Tailwind CSS storefront (`src/`) with 15 routes including `/assistant`, `/profile`, `/orders/:id`, and a 5-tab Merchant Admin Portal with `AI Insights`. |

---

## 🚀 Quick Start Guide

### 3-Command Quick Start
```powershell
cd aishoppingassistant && npm install
copy .env.example .env   # set JWT_SECRET to a 48+ char random string
npm run dev:all          # starts API (http://localhost:5000) & UI (http://localhost:5173)
```

> **Optional Seeding & Offline Mode**: Run `npm run seed` to pre-populate MongoDB & fallback users. If MongoDB is unavailable, the backend automatically uses resilient fallback storage. To test the chat UI without a live backend, set `VITE_CHAT_MOCK=true`.

### 1. Environment Configuration
Ensure `aishoppingassistant/.env` is configured (`JWT_SECRET` must be at least 32 characters; 48+ recommended):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/shopai
JWT_SECRET=<48+-char-random-secret>
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=<optional-server-side-gemini-key>
```

### 2. Run Individually (Alternative to `npm run dev:all`)
Backend API (`http://localhost:5000`, health at `/api/health`):
```powershell
cd aishoppingassistant
npm run seed
npm run server
```
Frontend (`http://localhost:5173`):
```powershell
cd aishoppingassistant
npm run dev
```

### 4. Build, Test & AI Evaluation Scripts
```powershell
cd aishoppingassistant
npm run build           # Production Vite bundle -> dist/
npm test                # 68 in-process verification assertions
npm run embed           # Generate/store embeddings for catalog & policies
npm run eval:retrieval  # Retrieval evaluation suite (see docs/EVAL.md)
npm run eval:agent      # 25-scenario conversational agent evaluation
```

---

## 👥 Pre-Seeded Demo Credentials

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Customer** | `demo@shopai.com` | `Demo@1234` | Browse atelier, AI Stylist, cart, checkout, `/profile`, `/orders/:id`, product reviews |
| **Admin** | `admin@shopai.com` | `Admin@1234` | Manage inventory, fulfill orders, upload product images, view `AI Insights` |

---

## 🧭 Storefront Routes (`src/App.jsx`)

* `/` — Home storefront & curated highlights
* `/products` & `/product/:id` — Catalog filtering, details & verified client reviews
* `/assistant` — Full-page AI Shopping Stylist (`ChatPanel` + floating widget across the app)
* `/cart` & `/checkout` — Shopping bag, coupons & API-backed order placement
* `/orders` & `/orders/:id` — Order history & live 4-step fulfillment timeline (`Confirmed`, `Packed`, `Shipped`, `Delivered`)
* `/profile` — Member profile & saved shipping address (`PUT /api/auth/profile`)
* `/wishlist` — Saved pieces
* `/login` & `/register` — Customer authentication & guest mode
* `/admin` & `/admin/login` — 5-tab Merchant Portal (`Register Product`, `Inventory`, `Order Fulfillment`, `Image Upload`, `AI Insights`)

---

## 📡 API Endpoint Reference

### Authentication (`/api/auth`)
* `POST /api/auth/register` — Register account (RegEx + Bcrypt + JWT)
* `POST /api/auth/login` — Sign in and receive JWT
* `GET  /api/auth/me` — Get current authenticated user (`verifyToken`)
* `PUT  /api/auth/profile` — Update name and saved shipping address (`verifyToken`)
* `GET  /api/auth/users` — Admin only: list registered users

### Products & Reviews (`/api/products`)
* `GET    /api/products` — List catalog products with search, category, price, stock, and sort filters
* `GET    /api/products/:id` — Retrieve single product details
* `POST   /api/products` — Admin only: create product
* `PUT    /api/products/:id` — Admin only: update product details/stock
* `DELETE /api/products/:id` — Admin only: delete product
* `POST   /api/products/:id/reviews` — Authenticated (`verifyToken`): add review, recompute `rating` & `reviewsCount`, and trigger `reindexProduct(id)`

### Orders (`/api/orders`)
* `POST /api/orders` — Place order (authenticated or guest checkout)
* `GET  /api/orders` — List orders (`verifyToken`; admin sees all, customer sees own)
* `GET  /api/orders/:id` — Retrieve single order (`verifyToken`; owner or admin only)
* `PUT  /api/orders/:id/status` — Admin only: update order fulfillment status

### AI Stylist Chat (`/api/chat`)
* `POST   /api/chat` — Send `{ sessionId, message }` and receive reply, matched products, sources, actions, and telemetry metadata
* `POST   /api/chat/feedback` — Submit thumbs up/down (`{ messageId, rating: 1 | -1 }`)
* `DELETE /api/chat/session/:sessionId` — Clear server chat session
* `GET    /api/chat/metrics` — Admin telemetry (`totalChats`, latency, cache hit rate, fallback rate, thumbs-up rate, `topQueries`)

### Image Upload (`/api/upload`)
* `POST   /api/upload/product-image` — Multer image upload (`productImage`, JWT protected)
* `GET    /api/upload/files` — List uploaded files
* `DELETE /api/upload/files/:filename` — Admin only: delete uploaded file
