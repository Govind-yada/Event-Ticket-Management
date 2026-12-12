# EventPulse — Full-Stack Event Ticket Booking System

EventPulse is a production-quality full-stack Event Ticket Booking System built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, and **React (Vite + Tailwind CSS)** following **Test-Driven Development (TDD)**, **SOLID principles**, and **Clean Architecture**.

---

## 1. Project Overview

EventPulse enables users to browse upcoming events, search and filter by keyword/venue/category/date/price, reserve tickets with concurrency-safe seat locking, view booking receipts, and cancel reservations before an event starts. Administrators manage events, adjust seat capacity, and monitor platform-wide bookings and revenue through a dedicated Admin Console.

---

## 2. Features

- **Authentication & RBAC:**
  - User registration with `bcrypt` password hashing (10 salt rounds).
  - Stateless JWT authentication with expiration and verification middleware.
  - Strict privilege-escalation protection (users cannot self-register as `admin`).
  - Controlled idempotent admin seeding via `seedAdmin.js` and environment variables.
- **Event Management:**
  - Admin CRUD for events (`POST`, `PUT`, `DELETE`), unique uppercase `eventCode` enforcement, and `POST /api/events/:id/add-seats`.
  - Authenticated listing of upcoming events with bounded pagination (`limit <= 50`).
  - Multi-criteria search & filter (`q`, `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`) with ReDoS-safe regex escaping.
  - Guards against deleting events that have active confirmed bookings.
- **Concurrency-Safe Ticket Booking:**
  - Atomic conditional seat decrement (`Event.findOneAndUpdate` checking `dateTime > now` and `availableSeats >= tickets`) prevents overbooking under simultaneous requests.
  - Server-side price calculation (`ticketPrice * tickets`) ignoring any client-supplied price fields.
  - Explicit compensating rollback restoring seats if booking persistence fails after reservation.
- **Booking Cancellation & History:**
  - Users can view only their own bookings (`GET /api/bookings/me`).
  - Owner-only pre-event cancellation (`POST /api/bookings/:id/cancel`) with atomic `status: 'confirmed' -> 'cancelled'` transition so concurrent cancellations cannot double-restore seats.
  - Soft-cancellation preserves audit history (`status: 'cancelled'`, `cancelledAt`).
- **Security Hardening:**
  - `helmet` security headers, `cors` origin allowlist, `express-mongo-sanitize` NoSQL operator sanitization, `express-rate-limit` on auth endpoints, 10 KB JSON payload cap, and centralized error handling.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, JavaScript (ES6+), Tailwind CSS, Framer Motion, React Router v6, Axios, Context API, Lucide React |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `validator` |
| **Security** | `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`, `dotenv` |
| **Testing** | Jest, Supertest, React Testing Library, `@testing-library/user-event` |
| **Tooling & Ops** | Git, ESLint, Prettier, Docker & Docker Compose, Render (`render.yaml`), Vercel (`vercel.json`) |

---

## 4. Architecture

The backend follows a layered **Controller → Service → Model** architecture with dedicated **Validators** and **Middleware**:

- **Routes (`src/routes/`):** Declare HTTP endpoints, rate limiters, and attach authentication/authorization middleware.
- **Controllers (`src/controllers/`):** Thin HTTP adapters that parse inputs, invoke validators, call services, and format JSON responses.
- **Validators (`src/validators/`):** Pure, unit-tested input validation and sanitization rules.
- **Services (`src/services/`):** Encapsulate domain business rules, atomic MongoDB updates, and compensating rollbacks.
- **Models (`src/models/`):** Mongoose schemas, indexes, password hashing hooks, and safe JSON serialization.
- **Middleware (`src/middleware/`):** JWT authentication, role-based access control (`authorizeRoles`), and centralized error normalization.

---

## 5. Folder Structure

```text
event-ticket-booking-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection & environment loader
│   │   ├── controllers/     # Thin HTTP request handlers
│   │   ├── middleware/      # Auth, RBAC, and centralized error handlers
│   │   ├── models/          # User, Event, and Booking Mongoose schemas
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic & atomic concurrency operations
│   │   ├── utils/           # AppError, JWT helpers, admin & demo seeders
│   │   ├── validators/      # Input validation modules
│   │   ├── app.js           # Express app factory
│   │   └── server.js        # Server entrypoint
│   ├── tests/
│   │   ├── unit/            # Validator, middleware, config & rollback unit tests
│   │   └── integration/     # Supertest + real MongoDB integration & race tests
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/      # Navbar, EventCard, EventFilters, ConfirmModal, etc.
│   │   ├── context/         # AuthContext state provider
│   │   ├── hooks/           # useAuth hook
│   │   ├── layouts/         # MainLayout wrapper
│   │   ├── pages/           # Public, User, and Admin pages
│   │   ├── services/        # Axios API client & domain services
│   │   ├── tests/           # React Testing Library suites
│   │   ├── utils/           # Formatting & error extraction helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vercel.json
│   └── package.json
├── prompts/                 # AI session export archive & guide
├── screenshots/             # Captured live application screenshots
├── docker-compose.yml
├── render.yaml
├── .gitignore
└── README.md
```
---

## 6. Database Models

### `User`
- `name` (`String`, required, 2–80 chars)
- `email` (`String`, required, unique, lowercase)
- `password` (`String`, required, min 6 chars, `select: false`, hashed via `bcrypt`)
- `role` (`'user' | 'admin'`, default `'user'`)
- `createdAt`, `updatedAt` (timestamps)

### `Event`
- `eventCode` (`String`, required, unique, uppercase)
- `name` (`String`, required)
- `venue` (`String`, required)
- `category` (`String`, required)
- `description` (`String`, optional)
- `dateTime` (`Date`, required, indexed)
- `ticketPrice` (`Number`, required, `>= 0`)
- `availableSeats` (`Number`, required, integer `>= 0`)
- `createdAt`, `updatedAt` (timestamps)

### `Booking`
- `userId` (`ObjectId` ref `User`, required)
- `eventId` (`ObjectId` ref `Event`, required)
- `tickets` (`Number`, required, integer `>= 1`)
- `ticketPrice` (`Number`, required, snapshot at booking time)
- `totalPrice` (`Number`, required, server-calculated)
- `bookingDate` (`Date`, default `Date.now`)
- `status` (`'confirmed' | 'cancelled'`, default `'confirmed'`)
- `cancelledAt` (`Date`, default `null`)
- `createdAt`, `updatedAt` (timestamps)

---

## 7. API Documentation

All protected endpoints require header: `Authorization: Bearer <jwt_token>`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a standard user (`role: 'user'`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Authenticated | Fetch current user profile |
| `GET` | `/api/events` | Authenticated | List upcoming events (`page`, `limit`) |
| `GET` | `/api/events/search` | Authenticated | Search/filter (`q`, `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`) |
| `GET` | `/api/events/:id` | Authenticated | Get single event details |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update event fields |
| `DELETE` | `/api/events/:id` | Admin | Delete an event (blocked if confirmed bookings exist) |
| `POST` | `/api/events/:id/add-seats` | Admin | Atomically add `{ seats }` to `availableSeats` |
| `POST` | `/api/events/:id/book` | Authenticated | Atomically reserve `{ tickets }` and create booking |
| `GET` | `/api/bookings/me` | Authenticated | List current user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel confirmed booking before event start & restore seats |
| `GET` | `/api/bookings` | Admin | List all platform bookings & revenue stats |

---

## 8. Installation Instructions

```bash
git clone <repository-url>
cd event-ticket-booking-system

# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

---

## 9. Environment Variable Configuration

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/event_booking_dev?retryWrites=true&w=majority
MONGO_URI_TEST=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/event_booking_test?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_64_char_random_secret
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:5173
ADMIN_NAME=System Admin
ADMIN_EMAIL=admin@eventhub.local
ADMIN_PASSWORD=ChangeThisAdminPass123!
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 10. Backend Setup

```bash
cd backend

# Seed initial admin user (idempotent)
npm run seed:admin

# Optional: seed admin + 6 sample upcoming events for local exploration
node src/utils/seedDemoData.js

# Start development server
npm run dev
```

---

## 11. Frontend Setup

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 12. How to Run Tests

### Backend Unit & Integration Tests (Real MongoDB)
Ensure `MONGO_URI_TEST` in `backend/.env` points to a real MongoDB database:

```bash
cd backend
npm test
npm run test:coverage
npm run lint
```

### Frontend Component & Integration Tests
```bash
cd frontend
npm test
npm run test:coverage
npm run lint
```

---

## 13. Test Report

All suites were executed against a real MongoDB Atlas database (`event_booking_test`) and JSDOM (`@testing-library/react`).

| Suite | Suites Passed | Tests Passed | Statement Coverage | Notes |
| --- | --- | --- | --- | --- |
| **Backend (`jest --coverage`)** | 13 / 13 | 53 / 53 | 86.44% | Covers auth, bcrypt, RBAC, CRUD, search/filters, date-only search, boolean coercion rejection, concurrency race conditions, rollback compensation, cancellation concurrency, Helmet, NoSQL injection |
| **Frontend (`jest --coverage`)** | 7 / 7 | 17 / 17 | 72.37% | Covers EventCard states, Login/Register split-screen & password toggle, HomePage discovery & newsletter, Profile dashboard, Event Details price calculation & booking flow, My Bookings cancellation modal, Search/Filter, Protected & Admin routes |
| **ESLint (`backend` & `frontend`)** | — | 0 errors | — | Clean lint pass across `src` and `tests` |

---

## 14. Application Screenshots

| Screen | Preview |
| --- | --- |
| **Split-Screen Login** | ![Login Page](screenshots/login-page.png) |
| **Events Discovery Homepage** | ![Events Homepage](screenshots/home-page.png) |
| **Events Listing & Price Slider** | ![Events Listing](screenshots/events-listing.png) |
| **Event Details & Booking Panel** | ![Event Details](screenshots/event-details.png) |
| **Booking Confirmation** | ![Booking Confirmation](screenshots/booking-confirmation.png) |
| **My Bookings & Cancellation** | ![My Bookings](screenshots/my-bookings.png) |
| **Admin Studio Console** | ![Admin Dashboard](screenshots/admin-dashboard.png) |

---

## 15. Deployment Instructions

### Option A: Render (Backend) + Vercel (Frontend) + MongoDB Atlas
1. **Database:** Provision a MongoDB Atlas cluster and copy the `mongodb+srv://` URI.
2. **Backend (Render):** Connect the repository using [`render.yaml`](render.yaml) (`rootDir: backend`). Configure `MONGO_URI`, `CORS_ORIGIN` (your Vercel domain), `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in Render environment settings, then run `npm run seed:admin` once via Render Shell.
3. **Frontend (Vercel):** Import `frontend/` in Vercel (`vercel.json` is preconfigured for SPA routing). Set `VITE_API_BASE_URL` to your Render API base URL (`https://<your-api>.onrender.com/api`).

### Option B: Docker Compose
```bash
docker compose up --build -d
```

---

## 16. My AI Usage

- **AI Tools Used:** Antigravity (Gemini 4 Hydrogen) was used as a pair-programming assistant inside the IDE.
- **Tasks Assisted:**
  - Scaffolding the backend/frontend directory structure, Jest/Babel/ESLint/Tailwind configuration, and Docker/deployment manifests.
  - Iterating through Red-Green-Refactor TDD cycles for authentication, event management, atomic ticket booking, and cancellation endpoints.
  - Generating React page layouts, Tailwind styling, React Testing Library test suites, and verifying live browser flows.
- **Verification of Generated Suggestions:**
  - Every backend feature followed strict Red-Green-Refactor verification against a real MongoDB Atlas test database (`event_booking_test`), including concurrent `Promise.all` booking/cancellation race tests and unit-level rollback tests.
  - All frontend flows were verified both with React Testing Library and live end-to-end execution in a real browser against the running Express + Vite servers.
  - ESLint and Vite production builds were executed after changes to catch global/module incompatibilities.
- **Manual Review & Architectural Decisions:**
  - Selected Express 4 (`^4.21.2`) over Express 5 to ensure full compatibility with `express-mongo-sanitize`.
  - Replaced `import.meta.env` usage with Vite `define` (`__API_BASE_URL__`) so Jest and Vite share identical code paths without extra Babel plugins.
  - Used atomic conditional `findOneAndUpdate` filters combined with compensating rollback updates so concurrency safety works reliably on both standalone MongoDB and Replica Set/Atlas deployments.
  - Carefully kept `.env` credentials out of Git commits and `prompts/` documentation.
- **Impact on Speed and Quality:**
  - AI assistance accelerated boilerplate setup, test matrix coverage (especially edge cases like decimal ticket counts, spoofed totals, and NoSQL operator payloads), and responsive UI polish, while strict TDD cycles ensured every generated module remained verifiable and maintainable.
