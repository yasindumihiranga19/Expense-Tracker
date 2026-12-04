# Expense Tracker

A small full-stack app to record expenses and see the total at a glance.
Built with **React**, **Node.js (Express)** and **PostgreSQL**.

![Expense Tracker screenshot](docs/screenshot.png)

## Features

- Add an expense (title, amount, category), with validation on the client and the server
- View all expenses, newest first
- Delete an expense (with confirmation)
- See the total of all expenses, calculated by the database

## Tech stack

| Part | Choice | Why |
| --- | --- | --- |
| Frontend | React 19 + Vite | Current standard for React apps; fast dev server |
| Styling | Plain CSS with CSS variables and CSS Modules | Full control over a clean UI, no heavy UI library |
| Backend | Node.js + Express 5 | Widely used; Express 5 forwards async errors automatically |
| Database | PostgreSQL 16 with `pg` | Raw parameterized SQL: simple, explicit, safe from SQL injection |
| Validation | zod | Declarative schemas with clear error messages |
| Tests | Vitest, Supertest, React Testing Library | One test runner for both sides |

## Getting started

**Prerequisites:** Node.js 20+ and either Docker or a local PostgreSQL.

```bash
# 1. Start PostgreSQL (creates the table automatically on first run)
docker compose up -d

# 2. Start the API on http://localhost:4000
cd server
cp .env.example .env
npm install
npm run dev

# 3. In a second terminal, start the client on http://localhost:5173
cd client
npm install
npm run dev
```

Open http://localhost:5173.

**Without Docker:** create a database called `expense_tracker`, set `DATABASE_URL` in `server/.env`, then run `npm run db:init` in `server/` to create the table.

### Environment variables (`server/.env`)

| Name | Example | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:5432/expense_tracker` | PostgreSQL connection |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |

## API

All responses are JSON. Errors always look like `{ "error": { "message": "...", "details": [...] } }`.

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| `GET` | `/api/expenses` | `200` `{ data: Expense[], total: number }` | `500` |
| `POST` | `/api/expenses` | `201` `{ data: Expense }` | `400` validation |
| `DELETE` | `/api/expenses/:id` | `204` | `400` invalid id, `404` not found |
| `GET` | `/api/categories` | `200` `{ data: string[] }` | `500` |
| `GET` | `/api/health` | `200` `{ status: "ok" }` | |

Example:

```bash
curl -X POST http://localhost:4000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{"title":"Lunch","amount":12.5,"category":"Food"}'
```

## Project structure

```
expense-tracker/
├── docker-compose.yml        # PostgreSQL for local development
├── server/
│   ├── db/schema.sql         # expenses table
│   ├── src/
│   │   ├── app.js            # builds the Express app (imported by tests)
│   │   ├── server.js         # starts it
│   │   ├── config/           # env variables, database pool
│   │   ├── constants/        # categories (single source of truth)
│   │   ├── routes/           # URL -> validation -> controller
│   │   ├── controllers/      # HTTP in, JSON out
│   │   ├── services/         # business rules
│   │   ├── repositories/     # SQL
│   │   ├── validators/       # zod schemas
│   │   ├── middleware/       # validate, notFound, errorHandler
│   │   └── utils/AppError.js
│   └── tests/
└── client/
    └── src/
        ├── api/expenses.js   # every HTTP call
        ├── hooks/useExpenses.js
        ├── components/       # TotalCard, ExpenseForm, ExpenseList, ExpenseItem
        ├── utils/            # formatting and validation helpers
        └── styles/global.css # design tokens
```

## Architecture and design decisions

- **Layered backend.** `routes → controller → service → repository`. Each layer has one job, so a change to SQL never touches HTTP code, and business rules can be unit tested with the repository mocked.
- **Central error handling.** Any layer throws `AppError(status, message)`; one middleware turns every error into the same JSON shape and hides internal details for unexpected errors.
- **Validation in three places.** The client validates for fast feedback, the API validates because it can be called directly, and database `CHECK` constraints are the last safety net.
- **Money is exact.** Amounts are `NUMERIC(12,2)` and the total is a SQL `SUM`, so there are no floating-point rounding errors.
- **Custom hook for data.** `useExpenses` owns fetching and state; components only receive props and render. No Redux, because one page with one hook does not need it.
- **Accessible UI.** Real labels, errors linked with `aria-describedby`, keyboard-friendly controls, visible focus, and the total announced with `aria-live`.

## Tests

```bash
cd server && npm test   # service unit tests + API tests (no database needed)
cd client && npm test   # component tests
```

## What I would add next

- Edit an expense, and filter by category or date
- User accounts (authentication) with a `user_id` on each expense
- Pagination with a separate summary endpoint for the total
- Database migrations, TypeScript, and CI with GitHub Actions
