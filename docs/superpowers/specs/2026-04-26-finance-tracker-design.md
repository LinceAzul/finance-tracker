# Finance Tracker — Design Spec
**Date:** 2026-04-26  
**Status:** Approved

---

## Overview

Personal finance tracking web application for single-user use. Tracks income and expenses, visualizes spending patterns, and manages custom categories. Built with Next.js 14, Supabase, Tailwind CSS, shadcn/ui, and Recharts. Deployable to Vercel.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Components | shadcn/ui |
| Charts | Recharts |
| Backend / Auth / DB | Supabase (Auth + PostgreSQL) |
| Deploy | Vercel |
| Package manager | pnpm |

---

## Architecture

### Data flow

- Pages are **Server Components** — data fetching happens server-side, no API routes needed.
- Mutations (add/delete transactions, add/delete categories) use **Next.js Server Actions**.
- Chart components are **Client Components** that receive pre-processed data as props.
- Auth is handled by **Supabase Auth** (email/password). A Next.js middleware file protects all app routes and redirects unauthenticated users to `/login`.

### Auth

- Single user. No Row Level Security policies needed beyond filtering by `auth.uid()` in queries.
- Login page at `/login` with email + password form.
- Middleware protects the `(app)` route group. If session is valid, `/` redirects to `/dashboard`.

---

## Database Schema

### `transactions`

```sql
id          uuid        PRIMARY KEY DEFAULT gen_random_uuid()
user_id     uuid        NOT NULL REFERENCES auth.users(id)
type        text        NOT NULL  -- 'income' | 'expense'
category_id uuid        NOT NULL REFERENCES categories(id)
amount      numeric     NOT NULL  -- always positive
date        date        NOT NULL
note        text
created_at  timestamptz DEFAULT now()
```

### `categories`

```sql
id          uuid        PRIMARY KEY DEFAULT gen_random_uuid()
user_id     uuid        NOT NULL REFERENCES auth.users(id)
label       text        NOT NULL
icon        text        NOT NULL  -- emoji
color       text        NOT NULL  -- hex color
created_at  timestamptz DEFAULT now()
```

---

## Seed Data

Script at `scripts/seed.ts`. Creates the user's categories and 3 months of transactions.

**Default categories:**

| id slug | Label | Icon | Color |
|---|---|---|---|
| alquiler | Alquiler | 🏠 | #6366f1 |
| comida | Comida | 🍽️ | #f59e0b |
| transporte | Transporte | 🚗 | #3b82f6 |
| suscripciones | Suscripciones | 📱 | #8b5cf6 |
| gimnasio | Gimnasio | 💪 | #22c55e |
| ocio | Ocio | 🎮 | #ec4899 |
| otros | Otros | 📦 | #94a3b8 |

**Monthly recurring transactions (seeded for 3 months):**

| Type | Category | Amount |
|---|---|---|
| income | otros | 1.975€ |
| expense | alquiler | 600€ |
| expense | comida | 275€ |
| expense | transporte | 125€ |
| expense | gimnasio | 60€ |
| expense | suscripciones | 42€ |

→ Free balance: 873€/month · Savings rate: ~44%

---

## Folder Structure

```
finance-tracker/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx
│   ├── (app)/
│   │   ├── layout.tsx              ← sidebar + header shell
│   │   ├── dashboard/page.tsx
│   │   ├── history/page.tsx
│   │   ├── summary/page.tsx
│   │   ├── categories/page.tsx
│   │   └── investments/page.tsx    ← placeholder
│   ├── layout.tsx                  ← root layout, providers, fonts
│   └── middleware.ts
├── components/
│   ├── ui/                         ← shadcn auto-generated
│   ├── dashboard/
│   │   ├── MetricCard.tsx
│   │   ├── ExpenseDonutChart.tsx
│   │   ├── IncomeExpenseBarChart.tsx
│   │   └── BalanceLineChart.tsx
│   ├── transactions/
│   │   ├── AddTransactionSheet.tsx ← shadcn Sheet, slides from right
│   │   ├── TransactionList.tsx
│   │   └── TransactionFilters.tsx
│   ├── categories/
│   │   ├── CategoryList.tsx
│   │   └── AddCategoryForm.tsx
│   └── layout/
│       ├── Sidebar.tsx
│       └── Header.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts               ← createBrowserClient
│   │   └── server.ts               ← createServerClient (cookies)
│   ├── actions/
│   │   ├── transactions.ts         ← Server Actions
│   │   └── categories.ts           ← Server Actions
│   └── utils.ts                    ← formatCurrency, formatDate
├── types/
│   └── index.ts                    ← Transaction, Category, TransactionType
├── hooks/
│   └── useTransactionFilters.ts
├── scripts/
│   └── seed.ts
├── vercel.json
├── .env.local.example
└── README.md
```

---

## Pages & Features

### `/login`
- Email + password form using shadcn Card + Input + Button.
- On success: redirect to `/dashboard`.
- Error state shown inline.

### `/dashboard`
- **4 MetricCards** (2×2 on mobile, 4-col row on desktop):
  - Ingresos del mes · Gastos del mes · Balance libre · Tasa de ahorro
- **3 Charts** (stacked on mobile, 2+1 grid on desktop):
  - `ExpenseDonutChart` — expense distribution by category, current month
  - `IncomeExpenseBarChart` — income vs expenses, last 6 months
  - `BalanceLineChart` — balance evolution over time
- **"Añadir transacción"** button → opens `AddTransactionSheet`

### `/history`
- **Filters**: month selector (Select) + category toggle group
- **TransactionList**: date, icon, category badge, note, amount (green/red), delete button
- Sorted by date descending, paginated or full scroll

### `/summary`
- **Income section**: total income card + full list of income transactions
- **Expense section**: total expenses card + full list of expense transactions
- Both sections filterable by month
- Collapsible lists

### `/categories`
- Grid of current categories (icon + label + color swatch)
- **Add category**: inline form — label, emoji picker (simple text input), color picker
- **Delete category**: only allowed if no transactions reference it; otherwise shows warning

### `/investments`
- Placeholder page: "Próximamente — sección de inversiones"
- Consistent layout with the rest of the app

---

## UI Design

### Color palette (dark mode default, light mode toggle)

| Token | Dark | Light |
|---|---|---|
| Background | `#0f1117` | `#f8fafc` |
| Card background | `#1a1d27` | `#ffffff` |
| Border | `#2a2d3a` | `#e2e8f0` |
| Primary accent | `#6366f1` | `#6366f1` |
| Income (positive) | `#22c55e` | `#16a34a` |
| Expense (negative) | `#ef4444` | `#dc2626` |
| Text primary | `#f1f5f9` | `#0f172a` |
| Text secondary | `#94a3b8` | `#64748b` |

### Key interaction patterns
- **Add transaction**: shadcn `Sheet` sliding from the right — better UX on mobile than a centered modal
- **Category filters in history**: `ToggleGroup` — tap to select/deselect
- **Transaction amounts**: always colored green (income) or red (expense)
- **Charts**: use the category color map for consistent color coding across donut and bars

### Navigation (sidebar on desktop, bottom nav on mobile)
```
📊 Dashboard
📋 Historial
📈 Resumen
⚙️ Categorías
💼 Inversiones
```

---

## Git & Deploy

- Repo initialized locally, pushed to GitHub as `finance-tracker` (public or private, user decides)
- Semantic commits: `feat:`, `fix:`, `chore:`, `docs:`
- `vercel.json` — minimal, declares Next.js framework
- `.env.local.example` — documents required env vars:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `README.md` with: project overview, local setup steps, Supabase setup guide, seed instructions, env vars table, deploy to Vercel button

---

## Out of Scope (v1)

- Recurring transaction scheduling (the seed just creates past data manually)
- Budget limits / alerts
- Export to CSV
- Investment tracking (placeholder only)
- Multi-currency support
- Mobile app / PWA
