# SwiftParcel Courier Booking & Tracking System (SET A)

**Roll Number:** 24DCE114  
**Batch:** B  
**Course:** ITUE301 Practical Examination  

---

## 1. Project Introduction

SwiftParcel is a full-stack courier booking and parcel tracking application built with React (Vite), Node.js, Express.js, and MongoDB (Mongoose). It supports customer registration and JWT-based authentication, hub-validated parcel booking with backend charge calculation, in-memory hub caching (`node-cache`), asynchronous event-driven SMS notifications (`EventEmitter`), client-side parcel filtering and cancellation, and role-protected agent parcel status management with lazy-loaded UI code splitting.

---

## 2. Technology Stack

- **Frontend:** React 19, Vite 8, React Router DOM 7
- **Backend:** Node.js, Express.js, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`, `node-cache`
- **Database:** MongoDB + Mongoose (local MongoDB server via MongoDB Compass)
- **API Testing:** Postman

---

## 3. Folder Structure

```text
swiftparcel-exam/
├── .gitignore
├── README.md
├── 24DCE114_SetA_Report.pdf
├── postman/
│   └── SwiftParcel_API.postman_collection.json
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   └── seed/
│       └── seedHubs.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── AgentPanel.jsx
            ├── BookParcelPage.jsx
            ├── LoginPage.jsx
            └── MyParcelsPage.jsx
```

---

## 4. Installation & Startup

### Backend Installation & Seed

```bash
cd backend
npm install
```

Create `backend/.env` based on `backend/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_local_jwt_secret
```

Seed the initial hubs (2 operational, 1 non-operational; idempotent):

```bash
npm run seed
```

Start the backend server on port `5000`:

```bash
npm start
```

### Frontend Installation & Startup

```bash
cd frontend
npm install
```

Create `frontend/.env` based on `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000
```

Start the Vite development server:

```bash
npm run dev
```

Build the production bundle:

```bash
npm run build
```

---

## 5. MongoDB Compass Setup & Connection

1. Ensure the local MongoDB service is running on `127.0.0.1:27017`.
2. Open **MongoDB Compass** and connect to `mongodb://127.0.0.1:27017`.
3. Select or refresh the `swiftparcel` database after running `npm run seed` in `backend/`.
4. Verify the collections created by Mongoose:
   - `customers`
   - `hubs` (3 seeded hub documents: Ahmedabad Central Hub, Surat Express Hub, Vadodara Maintenance Hub)
   - `parcels` (with compound index `{ customerId: 1, createdAt: -1 }`)

---

## 6. Environment Configuration

- `backend/.env.example`:
  - `PORT` — Express server port (`5000`)
  - `MONGO_URI` — MongoDB connection string (`mongodb://127.0.0.1:27017/swiftparcel`)
  - `JWT_SECRET` — Secret key used to sign/verify 1-hour JWT tokens
- `frontend/.env.example`:
  - `VITE_API_URL` — Backend API base URL (`http://localhost:5000`)

*(Actual `.env` files are excluded from Git via `.gitignore`.)*

---

## 7. API Endpoint Table

| # | Method | Endpoint | Auth / Role | Description |
|---|--------|----------|-------------|-------------|
| 1 | `POST` | `/api/v1/auth/register` | Public | Register a new customer (forces role `customer`, hashes password with bcrypt) |
| 2 | `POST` | `/api/v1/auth/login` | Public | Authenticate customer/agent and issue 1-hour JWT (`{ id, role }`) |
| 3 | `GET` | `/api/v1/hubs` | Public | List all hubs (`node-cache` key `hubs:all`, TTL 60s, returns `X-Cache: MISS/HIT`) |
| 4 | `PATCH` | `/api/v1/hubs/:id` | Bearer JWT + `agent` | Update hub details/status and invalidate `hubs:all` cache |
| 5 | `POST` | `/api/v1/parcels` | Bearer JWT | Book parcel (validates hub & weight, computes charge, emits `parcel-booked`) |
| 6 | `GET` | `/api/v1/parcels/my` | Bearer JWT | List authenticated user's parcels (newest first, populates `originHubId`) |
| 7 | `PATCH` | `/api/v1/parcels/:id/cancel` | Bearer JWT (owner) | Cancel a parcel if owned by caller and current status is `booked` |
| 8 | `PATCH` | `/api/v1/parcels/:id/status` | Bearer JWT + `agent` | Advance parcel status sequentially (`booked` -> `in-transit` -> `out-for-delivery` -> `delivered`) |

---

## 8. Richardson Maturity Model Assessment

**Level:** **Level 2 (HTTP Verbs + Resource URIs + Status Codes)**

**Justification:**  
SwiftParcel models domain nouns as clean versioned resource URIs (`/api/v1/hubs`, `/api/v1/parcels`) and pairs them with standard HTTP methods (`GET`, `POST`, `PATCH`) and accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not embed hypermedia navigation links (`HATEOAS`) in JSON payloads, so it sits at Level 2 rather than Level 3.

---

## 9. Bundle Size Comparison (`npm run build`)

| Build State | Main JS Chunk | Raw Size | Gzip Size | Lazy Agent Chunk |
|-------------|---------------|----------|-----------|------------------|
| **Before Lazy Loading** | `dist/assets/index-BWKMSyBJ.js` | `270.27 kB` | `85.43 kB` | None |
| **After Lazy Loading (`React.lazy` + `Suspense`)** | `dist/assets/index-RgrHTj_7.js` | `270.33 kB` | `85.78 kB` | `dist/assets/AgentPanel-BpGWzUQr.js` (`1.99 kB`, gzip `0.94 kB`) |

*Observation:* Splitting `AgentPanel` with `React.lazy` isolates `AgentPanel-BpGWzUQr.js` (`1.99 kB`) into an on-demand chunk downloaded only when `/agent` is opened; the `0.06 kB` difference in the main bundle reflects Vite's lightweight dynamic modulepreload helper relative to a small component chunk.

---

## 10. Cache Timing Results (`GET /api/v1/hubs`)

Each `MISS` trial was measured immediately after an agent `PATCH /api/v1/hubs/:id` cache invalidation, followed by a `HIT` trial.

| Trial | `X-Cache: MISS` HTTP Time (ms) | `X-Cache: HIT` HTTP Time (ms) |
|-------|-------------------------------|------------------------------|
| Trial 1 | `6.36` | `4.01` |
| Trial 2 | `6.52` | `3.29` |
| Trial 3 | `5.36` | `2.81` |
| **Average** | **`6.08 ms`** | **`3.37 ms`** |

*(Server-side `requestLogger` averages: MISS `4.45 ms` vs HIT `1.97 ms`, ~55% server processing reduction and ~44.6% end-to-end HTTP reduction.)*

---

## 11. Scaling Analysis

1. **Why `node-cache` is not shared across three backend instances:**  
   `node-cache` stores cached entries inside the Node.js process heap of a single server instance. If three Express instances run behind a load balancer, each maintains an isolated in-memory cache; when an agent updates a hub on Instance A and invalidates Instance A's `hubs:all` key, Instances B and C continue serving stale hub data until their 60-second TTL expires.
2. **Why in-process `EventEmitter` does not provide cross-instance delivery:**  
   Node's `EventEmitter` dispatches events synchronously/asynchronously within the same OS process memory. Events emitted on Instance A cannot be observed by listeners running on Instances B or C, and any pending simulated notification in memory is lost if that instance crashes or restarts.
3. **Redis as a shared cache replacement:**  
   Replacing `node-cache` with an external **Redis** cluster gives all backend instances a single shared cache store. A `DEL hubs:all` issued by any instance immediately invalidates the key for every instance.
4. **Message broker / distributed event processing for background events:**  
   Replacing the in-process `EventEmitter` with a durable message broker such as **RabbitMQ**, **Apache Kafka**, or **BullMQ (Redis-backed)** decouples booking from notification delivery: `POST /api/v1/parcels` publishes a `parcel-booked` job to a queue, and dedicated worker processes consume and retry notifications reliably across instances.
5. **Stateless service design:**  
   SwiftParcel already uses stateless JWT authentication (`Authorization: Bearer <token>`) with no server-side session store. Moving hub caching to Redis and background notifications to a message broker makes every Express API instance completely stateless, allowing horizontal auto-scaling behind a load balancer.
