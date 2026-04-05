# Personal Expense Tracker

A multi-user personal finance app with Google/GitHub OAuth, real-time budget alerts via WebSocket, and a React dashboard.

## Stack

| Layer | Technology |
|---|---|
| Backend | Node.js + Express |
| Database | SQLite via Prisma ORM |
| Auth | Google OAuth + GitHub OAuth (Passport.js) |
| Sessions | express-session + connect-sqlite3 |
| Real-time | ws (WebSocket) |
| Frontend | React + Vite + TailwindCSS |
| Tests | Jest + Supertest (backend), Vitest (frontend) |

---

## Project Structure

```
├── server.js                  # HTTP + WebSocket entry point
├── src/
│   ├── app.js                 # Express app, session, passport, routes
│   ├── middleware/
│   │   ├── auth.js            # isAuthenticated guard
│   │   ├── errorHandler.js    # Global error handler
│   │   └── passport.js        # Google + GitHub strategies
│   ├── routes/                # auth, categories, transactions, budget, search
│   ├── controllers/           # Business logic per resource
│   └── websocket/
│       ├── wsServer.js        # WebSocket server + broadcast
│       └── budgetAlerts.js    # 50/80/100% threshold logic
├── prisma/
│   └── schema.prisma          # User, Category, Transaction, Budget
├── tests/                     # Jest + Supertest backend tests
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Routing + auth guard + WS toast listener
│   │   ├── api/client.js      # fetch wrapper
│   │   ├── hooks/             # useAuth, useWebSocket
│   │   ├── pages/             # Login, Dashboard, Transactions, Categories, Budget
│   │   ├── components/        # Navbar, Modals, BudgetProgressBar
│   │   └── tests/             # Vitest frontend tests
│   └── vite.config.js         # Proxy to backend + Vitest config
└── .env.example
```

---

## Local Setup

### 1. Clone and configure environment

```bash
git clone <repo-url>
cd expense-tracker
cp .env.example .env
```

Edit `.env`:

```env
PORT=3000
SESSION_SECRET=your_random_secret_here

GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...

DATABASE_URL="file:./prisma/dev.db"
```

### 2. Backend

```bash
npm install
npx prisma migrate dev --name init
npm run dev
```

Backend runs at `http://localhost:3000`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`
Vite proxies all API requests to `localhost:3000` — no CORS setup needed.

---

## OAuth Setup

### Google

1. Go to [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials
2. Create **OAuth 2.0 Client ID** (Web application)
3. Add Authorized redirect URI:
   ```
   http://localhost:3000/auth/google/callback
   ```
4. Copy **Client ID** and **Client Secret** to `.env`

### GitHub

1. Go to GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
2. Set:
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/auth/github/callback`
3. Copy **Client ID** and **Client Secret** to `.env`

---

## API Reference

All endpoints (except `/auth/*`) require an authenticated session.

### Auth

| Method | Path | Description |
|---|---|---|
| GET | `/auth/google` | Redirect to Google OAuth |
| GET | `/auth/google/callback` | Google OAuth callback |
| GET | `/auth/github` | Redirect to GitHub OAuth |
| GET | `/auth/github/callback` | GitHub OAuth callback |
| GET | `/auth/me` | Returns current user |
| POST | `/auth/logout` | Ends session |

### Categories

| Method | Path | Description |
|---|---|---|
| GET | `/categories` | List all categories |
| POST | `/categories` | Create category `{ name }` |
| PUT | `/categories/:id` | Update category `{ name }` |
| DELETE | `/categories/:id` | Delete (blocked if transactions exist → 409) |

### Transactions

| Method | Path | Description |
|---|---|---|
| GET | `/transactions` | List with filters + pagination |
| POST | `/transactions` | Create `{ amount, date, description, categoryId }` |
| PUT | `/transactions/:id` | Update fields |
| DELETE | `/transactions/:id` | Delete |

**Query filters:** `categoryId`, `dateFrom`, `dateTo`, `amountMin`, `amountMax`, `page`, `limit`

### Budget

| Method | Path | Description |
|---|---|---|
| GET | `/budget` | List all budgets |
| POST | `/budget` | Create `{ month: "YYYY-MM", limit }` |
| PUT | `/budget/:id` | Update `{ limit }` |

### Search

| Method | Path | Description |
|---|---|---|
| GET | `/search` | Full-text + filter search |

**Query params:** `q`, `categoryId`, `dateFrom`, `dateTo`, `amountMin`, `amountMax`

---

## WebSocket Protocol

Connect to `ws://localhost:3000/ws`

**Subscribe (client → server):**
```json
{ "type": "subscribe", "channel": "budget-alerts" }
```

**Budget alert (server → client):**
```json
{
  "type": "alert",
  "threshold": 80,
  "month": "2026-04",
  "spent": 543.00,
  "budget": 600.00
}
```

Alerts fire at **50%**, **80%**, and **100%** of the monthly budget after each transaction create/update.

---

## Running Tests

### Backend

```bash
# Run all tests
npm test

# Watch mode
npx jest --watch
```

Test files:

| File | Coverage |
|---|---|
| `tests/auth.test.js` | Auth routes, 401 without session |
| `tests/categories.test.js` | CRUD, duplicate 409, block-delete |
| `tests/transactions.test.js` | CRUD, filters, pagination |
| `tests/authorization.test.js` | 401 for all protected routes |
| `tests/budgetAlerts.test.js` | 50/80/100% threshold logic, payload shape |

### Frontend

```bash
cd frontend
npm test

# UI mode
npx vitest --ui
```

Test files:

| File | Coverage |
|---|---|
| `LoginPage.test.jsx` | Render, OAuth links |
| `Dashboard.test.jsx` | Spend totals, recent transactions, budget bar |
| `BudgetProgressBar.test.jsx` | Percentages, color classes |
| `wsToast.test.jsx` | Toast on WS alert, emoji per threshold |

---

## Acceptance Checklist

- [x] Multi-user SSO (Google + GitHub)
- [x] Private data — all queries filtered by `userId`
- [x] Categories with block-delete rule
- [x] Transactions with filters and pagination
- [x] Monthly budget management
- [x] Search with multiple filters
- [x] WebSocket alerts at 50% / 80% / 100%
- [x] Backend tests (Jest + Supertest)
- [x] Frontend tests (Vitest)
- [x] Runs locally with `npm run dev`
