# Finance Tracker

Personal finance tracking web app built with Next.js 14, Supabase, shadcn/ui, and Recharts.

## Features

- Dashboard with income, expenses, free balance, and savings rate metrics
- 3 charts: expense distribution (donut), income vs expenses (bar), balance evolution (line)
- Transaction history with filters by month and category
- Add and delete transactions (income or expense) via a side sheet
- Custom category management — add new categories with emoji + color, delete unused ones
- Monthly income and expense totals with itemized lists (Resumen page)
- Dark mode by default with light mode toggle
- Mobile-first responsive layout

## Tech Stack

Next.js 14 · TypeScript · Tailwind CSS · shadcn/ui · Recharts · Supabase · Vercel

---

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/<your-user>/finance-tracker
cd finance-tracker
pnpm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**
2. Once created: **Settings → API** → copy **Project URL** and **anon public key**

### 3. Run the database schema

In Supabase Dashboard → **SQL Editor → New query**, paste the full contents of `supabase/schema.sql` and click **Run**.

### 4. Create your user account

In Supabase Dashboard → **Authentication → Users → Add user** → enter your email and password.

### 5. Set environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your values:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 6. Load example data (optional but recommended)

```bash
pnpm seed your@email.com yourpassword
```

This creates 7 categories and 3 months of recurring transactions so the dashboard renders with real data immediately.

### 7. Start the dev server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and log in.

---

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

---

## Running Tests

```bash
pnpm test
```

Tests cover utility functions (`formatCurrency`, `formatDate`, `getLastNMonths`) and all metrics calculations (`calculateMetrics`, `groupExpensesByCategory`, `groupByMonth`).

---

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → import `finance-tracker`
3. Add the two environment variables in Vercel project settings
4. Deploy — Vercel detects Next.js automatically

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)
