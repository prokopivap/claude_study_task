
# Claude Code Project Guide: Personal Expense Tracker

## Overview
This file explains how to build the Personal Expense Tracker MVP using Claude Code, including folder structure, commands, prompts, and architectural decisions.

## 1. Project Stack
- **Backend**: Node.js + Express
- **Frontend**: React + Vite + TailwindCSS
- **Database**: SQLite (via Prisma ORM)
- **Auth**: Google OAuth + GitHub OAuth (passport.js)
- **WebSocket**: ws library (separate endpoint)
- **Tests**: Jest + Supertest (backend), Vitest (frontend)

## 2. Claude Code Workflow
### Use these steps inside Claude Code:

### Step 1 — Create repository structure
Ask Claude:
```
Generate a Node.js Express backend skeleton with src, routes, controllers, middleware, websocket, prisma, tests folders.
```

### Step 2 — Configure OAuth
Ask Claude:
```
Implement Google OAuth and GitHub OAuth using passport.js with sessions and SQLite persistence.
```

### Step 3 — Implement Prisma schema
```
Create User, Category, Transaction, Budget tables.
```

### Step 4 — Backend API
Ask Claude to generate endpoints for:
- /auth/google, /auth/github
- /categories CRUD
- /transactions CRUD
- /budget CRUD
- /search
- WebSocket alerts logic

### Step 5 — Frontend generation
Ask Claude:
```
Create React + Vite UI with login screen, dashboard, transactions page, categories page, modals, filters, styled with Tailwind.
```

### Step 6 — WebSocket UI
Ask Claude:
```
Implement websocket client that shows toast notifications when receiving alert messages.
```

### Step 7 — Tests
Ask Claude:
```
Write Jest tests for mocked SSO, category + transaction creation, authorization, and budget alerts.
```

## 3. Running Locally
### Backend
```
npm install
npx prisma migrate dev
npm run dev
```

### Frontend
```
cd frontend
npm install
npm run dev
```

## 4. Category deletion rule
The project uses: **block deletion when transactions exist**.

## 5. OAuth Configuration
Set environment variables:
```
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
SESSION_SECRET=
```

## 6. WebSocket Protocol
Client → Server:
```
{
  "type": "subscribe",
  "channel": "budget-alerts"
}
```
Server → Client:
```
{
  "type": "alert",
  "threshold": 80,
  "month": "2026-04",
  "spent": 543,
  "budget": 600
}
```

## 7. Acceptance Checklist
- Multi-user SSO
- Private data
- Categories & transactions
- Monthly budget
- Search + filters
- WebSocket alerts 50/80/100
- Tests passing
- Runs locally

