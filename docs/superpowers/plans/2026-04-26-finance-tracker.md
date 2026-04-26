# Finance Tracker — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a personal finance tracking web app with Next.js 14, Supabase, Recharts, and shadcn/ui — deployable to Vercel.

**Architecture:** Server Components fetch data directly from Supabase; Server Actions handle all mutations (add/delete transactions and categories). Charts are Client Components that receive pre-processed data as props. A single user authenticates with Supabase Auth (email/password); middleware protects all `/dashboard`, `/history`, `/summary`, `/categories`, and `/investments` routes.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts, Supabase (`@supabase/ssr`), next-themes, Jest, React Testing Library, pnpm.

---

## Prerequisites (manual steps — do these before running any task)

1. Create a free Supabase project at https://supabase.com → New project → note the **Project URL** and **anon public key** (Settings → API).
2. In Supabase Dashboard → SQL Editor, run the schema from **Task 5** to create the tables.
3. In Supabase Dashboard → Authentication → Users, create your account manually (Add user → email + password).
4. Make sure you are logged into GitHub CLI: run `gh auth status`. If not logged in, run `gh auth login`.
5. Make sure pnpm is installed: `pnpm --version`. If not: `npm install -g pnpm`.

---

## File Map

| File | Purpose |
|---|---|
| `app/layout.tsx` | Root layout — ThemeProvider, Inter font |
| `app/page.tsx` | Redirect `/` → `/dashboard` |
| `app/(auth)/login/page.tsx` | Login form |
| `app/(auth)/login/actions.ts` | `login` Server Action |
| `app/(app)/layout.tsx` | App shell — sidebar + header |
| `app/(app)/dashboard/page.tsx` | Dashboard (metrics + charts) |
| `app/(app)/history/page.tsx` | Transaction history with filters |
| `app/(app)/summary/page.tsx` | Income/expense totals with lists |
| `app/(app)/categories/page.tsx` | Manage categories |
| `app/(app)/investments/page.tsx` | Placeholder page |
| `middleware.ts` | Route protection |
| `types/index.ts` | Transaction, Category, Metrics types |
| `lib/utils.ts` | formatCurrency, formatDate, getLastNMonths, cn |
| `lib/metrics.ts` | calculateMetrics, groupExpensesByCategory, groupByMonth |
| `lib/supabase/client.ts` | Browser Supabase client |
| `lib/supabase/server.ts` | Server Supabase client (cookies) |
| `lib/actions/transactions.ts` | addTransaction, deleteTransaction Server Actions |
| `lib/actions/categories.ts` | addCategory, deleteCategory, getCategories Server Actions |
| `components/layout/ThemeProvider.tsx` | next-themes wrapper |
| `components/layout/ThemeToggle.tsx` | Dark/light toggle button |
| `components/layout/Sidebar.tsx` | Nav sidebar (desktop) |
| `components/layout/Header.tsx` | Header with logout + theme toggle |
| `components/dashboard/MetricCard.tsx` | Single KPI card |
| `components/dashboard/ExpenseDonutChart.tsx` | Recharts pie chart |
| `components/dashboard/IncomeExpenseBarChart.tsx` | Recharts bar chart |
| `components/dashboard/BalanceLineChart.tsx` | Recharts line chart |
| `components/transactions/AddTransactionSheet.tsx` | shadcn Sheet for adding transactions |
| `components/transactions/TransactionList.tsx` | List wrapper |
| `components/transactions/TransactionItem.tsx` | Single row with delete |
| `components/transactions/TransactionFilters.tsx` | Month select + category toggles |
| `components/shared/MonthFilter.tsx` | Reusable month select |
| `components/summary/TotalSection.tsx` | Total + list for income or expenses |
| `components/categories/CategoryList.tsx` | Grid of category cards |
| `components/categories/CategoryCard.tsx` | Single category with delete |
| `components/categories/AddCategoryForm.tsx` | Add category form |
| `scripts/seed.ts` | Loads 3 months of example data |
| `supabase/schema.sql` | DB schema + RLS policies |
| `__tests__/lib/utils.test.ts` | Unit tests for formatCurrency, formatDate |
| `__tests__/lib/metrics.test.ts` | Unit tests for all metrics functions |
| `vercel.json` | Vercel deploy config |
| `.env.local.example` | Required env vars documentation |
| `README.md` | Setup guide |

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json` (via pnpm create)
- Create: `components.json` (via shadcn init)
- Create: `.env.local.example`
- Create: `vercel.json`

- [ ] **Step 1: Create Next.js 14 app**

```bash
cd C:/Users/LinceAzul/Desktop/tracker
pnpm create next-app@14 . --typescript --tailwind --eslint --app --src-dir=no --import-alias="@/*" --use-pnpm
```

When prompted: answer **No** to all `src/` and turbopack questions. The `--app` flag enables App Router.

Expected output ends with: `Success! Created next-app`

- [ ] **Step 2: Install runtime dependencies**

```bash
pnpm add @supabase/ssr @supabase/supabase-js next-themes recharts clsx tailwind-merge dotenv
```

Expected: packages installed, no errors.

- [ ] **Step 3: Install dev dependencies for testing**

```bash
pnpm add -D jest jest-environment-jsdom @types/jest @testing-library/react @testing-library/jest-dom @testing-library/user-event tsx
```

- [ ] **Step 4: Install shadcn/ui CLI and init**

```bash
pnpm dlx shadcn@latest init
```

When prompted:
- Style: **Default**
- Base color: **Slate**
- CSS variables: **Yes**

This generates `components/ui/`, updates `tailwind.config.ts`, and writes CSS variables into `app/globals.css`.

- [ ] **Step 5: Add required shadcn components**

```bash
pnpm dlx shadcn@latest add button card input label select sheet badge
```

- [ ] **Step 6: Initialize git repository**

```bash
git init
git add .
git commit -m "chore: initial Next.js 14 project with shadcn/ui and Supabase deps"
```

- [ ] **Step 7: Create GitHub repository and push**

```bash
gh repo create finance-tracker --public --source=. --remote=origin --push
```

Expected: repo created at `https://github.com/<your-user>/finance-tracker`

---

## Task 2: Testing Infrastructure

**Files:**
- Create: `jest.config.ts`
- Create: `jest.setup.ts`
- Modify: `package.json` (add test scripts)

- [ ] **Step 1: Create jest.config.ts**

```typescript
// jest.config.ts
import type { Config } from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
}

export default createJestConfig(config)
```

- [ ] **Step 2: Create jest.setup.ts**

```typescript
// jest.setup.ts
import '@testing-library/jest-dom'
```

- [ ] **Step 3: Add test scripts to package.json**

Open `package.json` and add inside `"scripts"`:
```json
"test": "jest",
"test:watch": "jest --watch",
"seed": "tsx scripts/seed.ts"
```

- [ ] **Step 4: Verify Jest runs**

```bash
pnpm test
```

Expected output: `No tests found, exiting with code 1` — this is correct; no tests exist yet.

- [ ] **Step 5: Commit**

```bash
git add jest.config.ts jest.setup.ts package.json
git commit -m "chore: add Jest and React Testing Library"
```

---

## Task 3: Types and Utility Functions (TDD)

**Files:**
- Create: `types/index.ts`
- Create: `lib/utils.ts`
- Create: `__tests__/lib/utils.test.ts`

- [ ] **Step 1: Create types/index.ts**

```typescript
// types/index.ts
export type TransactionType = 'income' | 'expense'

export interface Category {
  id: string
  user_id: string
  label: string
  icon: string
  color: string
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  type: TransactionType
  category_id: string
  amount: number
  date: string
  note: string | null
  created_at: string
  categories?: Category | null
}

export interface Metrics {
  totalIncome: number
  totalExpenses: number
  freeBalance: number
  savingsRate: number
}
```

- [ ] **Step 2: Write failing tests for utils**

```typescript
// __tests__/lib/utils.test.ts
import { formatCurrency, formatDate, getLastNMonths } from '@/lib/utils'

describe('formatCurrency', () => {
  it('formats a positive integer in euros', () => {
    const result = formatCurrency(1975)
    expect(result).toContain('1.975')
    expect(result).toContain('€')
  })

  it('formats zero', () => {
    const result = formatCurrency(0)
    expect(result).toContain('0')
    expect(result).toContain('€')
  })

  it('formats a decimal amount', () => {
    const result = formatCurrency(42.5)
    expect(result).toContain('42')
    expect(result).toContain('€')
  })
})

describe('formatDate', () => {
  it('formats a YYYY-MM-DD string to Spanish locale', () => {
    const result = formatDate('2026-04-01')
    expect(result).toMatch(/abr|Apr/i)
    expect(result).toContain('2026')
  })
})

describe('getLastNMonths', () => {
  it('returns n entries', () => {
    expect(getLastNMonths(6)).toHaveLength(6)
  })

  it('each entry has value in YYYY-MM format', () => {
    const months = getLastNMonths(3)
    months.forEach(m => {
      expect(m.value).toMatch(/^\d{4}-\d{2}$/)
    })
  })

  it('each entry has a non-empty label', () => {
    const months = getLastNMonths(3)
    months.forEach(m => {
      expect(m.label.length).toBeGreaterThan(0)
    })
  })
})
```

- [ ] **Step 3: Run tests to confirm they fail**

```bash
pnpm test __tests__/lib/utils.test.ts
```

Expected: `FAIL` with `Cannot find module '@/lib/utils'`

- [ ] **Step 4: Implement lib/utils.ts**

```typescript
// lib/utils.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString + 'T00:00:00'))
}

export function getLastNMonths(n: number): { value: string; label: string }[] {
  const months = []
  for (let i = 0; i < n; i++) {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - i)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
    months.push({ value, label })
  }
  return months
}
```

- [ ] **Step 5: Run tests to confirm they pass**

```bash
pnpm test __tests__/lib/utils.test.ts
```

Expected: `PASS __tests__/lib/utils.test.ts` — 7 tests passing.

- [ ] **Step 6: Commit**

```bash
git add types/index.ts lib/utils.ts __tests__/lib/utils.test.ts
git commit -m "feat: add types and utility functions with tests"
```

---

## Task 4: Metrics Functions (TDD)

**Files:**
- Create: `lib/metrics.ts`
- Create: `__tests__/lib/metrics.test.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// __tests__/lib/metrics.test.ts
import { calculateMetrics, groupExpensesByCategory, groupByMonth } from '@/lib/metrics'
import { Transaction } from '@/types'

const mockTransactions: Transaction[] = [
  {
    id: '1', user_id: 'u1', type: 'income', category_id: 'cat-otros',
    amount: 1975, date: '2026-04-01', note: 'Salario', created_at: '',
  },
  {
    id: '2', user_id: 'u1', type: 'expense', category_id: 'cat-alquiler',
    amount: 600, date: '2026-04-05', note: null, created_at: '',
  },
  {
    id: '3', user_id: 'u1', type: 'expense', category_id: 'cat-comida',
    amount: 275, date: '2026-04-10', note: null, created_at: '',
  },
  {
    id: '4', user_id: 'u1', type: 'income', category_id: 'cat-otros',
    amount: 500, date: '2026-03-01', note: 'Extra', created_at: '',
  },
  {
    id: '5', user_id: 'u1', type: 'expense', category_id: 'cat-alquiler',
    amount: 600, date: '2026-03-05', note: null, created_at: '',
  },
]

describe('calculateMetrics', () => {
  const aprilTx = mockTransactions.filter(t => t.date.startsWith('2026-04'))

  it('calculates total income', () => {
    expect(calculateMetrics(aprilTx).totalIncome).toBe(1975)
  })

  it('calculates total expenses', () => {
    expect(calculateMetrics(aprilTx).totalExpenses).toBe(875)
  })

  it('calculates free balance', () => {
    expect(calculateMetrics(aprilTx).freeBalance).toBe(1100)
  })

  it('calculates savings rate as percentage of income', () => {
    const rate = calculateMetrics(aprilTx).savingsRate
    expect(rate).toBeCloseTo(55.7, 0)
  })

  it('returns 0 savings rate when there is no income', () => {
    const expenseOnly = [mockTransactions[1]]
    expect(calculateMetrics(expenseOnly).savingsRate).toBe(0)
  })

  it('returns zeros for empty array', () => {
    const m = calculateMetrics([])
    expect(m.totalIncome).toBe(0)
    expect(m.totalExpenses).toBe(0)
    expect(m.freeBalance).toBe(0)
    expect(m.savingsRate).toBe(0)
  })
})

describe('groupExpensesByCategory', () => {
  it('sums expense amounts by category_id', () => {
    const result = groupExpensesByCategory(mockTransactions)
    expect(result['cat-alquiler']).toBe(1200)
    expect(result['cat-comida']).toBe(275)
  })

  it('does not include income entries', () => {
    const result = groupExpensesByCategory(mockTransactions)
    expect(result['cat-otros']).toBeUndefined()
  })
})

describe('groupByMonth', () => {
  it('groups income and expenses by YYYY-MM key', () => {
    const result = groupByMonth(mockTransactions)
    expect(result['2026-04'].income).toBe(1975)
    expect(result['2026-04'].expenses).toBe(875)
    expect(result['2026-03'].income).toBe(500)
    expect(result['2026-03'].expenses).toBe(600)
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
pnpm test __tests__/lib/metrics.test.ts
```

Expected: `FAIL` with `Cannot find module '@/lib/metrics'`

- [ ] **Step 3: Implement lib/metrics.ts**

```typescript
// lib/metrics.ts
import { Transaction, Metrics } from '@/types'

export function calculateMetrics(transactions: Transaction[]): Metrics {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const freeBalance = totalIncome - totalExpenses
  const savingsRate = totalIncome > 0 ? (freeBalance / totalIncome) * 100 : 0

  return { totalIncome, totalExpenses, freeBalance, savingsRate }
}

export function groupExpensesByCategory(
  transactions: Transaction[]
): Record<string, number> {
  return transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category_id] = (acc[t.category_id] ?? 0) + t.amount
      return acc
    }, {} as Record<string, number>)
}

export function groupByMonth(
  transactions: Transaction[]
): Record<string, { income: number; expenses: number }> {
  return transactions.reduce(
    (acc, t) => {
      const month = t.date.substring(0, 7)
      if (!acc[month]) acc[month] = { income: 0, expenses: 0 }
      if (t.type === 'income') acc[month].income += t.amount
      else acc[month].expenses += t.amount
      return acc
    },
    {} as Record<string, { income: number; expenses: number }>
  )
}
```

- [ ] **Step 4: Run all tests to confirm they pass**

```bash
pnpm test
```

Expected: `PASS __tests__/lib/utils.test.ts` and `PASS __tests__/lib/metrics.test.ts` — all tests passing.

- [ ] **Step 5: Commit**

```bash
git add lib/metrics.ts __tests__/lib/metrics.test.ts
git commit -m "feat: add metrics calculation functions with tests"
```

---

## Task 5: Supabase Schema and Clients

**Files:**
- Create: `supabase/schema.sql`
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`
- Create: `middleware.ts`
- Create: `.env.local` (from example — not committed)
- Create: `.env.local.example`

- [ ] **Step 1: Create supabase/schema.sql**

```sql
-- supabase/schema.sql
-- Run this in Supabase Dashboard → SQL Editor

create table if not exists categories (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users(id) on delete cascade,
  label       text        not null,
  icon        text        not null,
  color       text        not null,
  created_at  timestamptz default now()
);

create table if not exists transactions (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users(id) on delete cascade,
  type        text        not null check (type in ('income', 'expense')),
  category_id uuid        not null references categories(id),
  amount      numeric     not null check (amount > 0),
  date        date        not null,
  note        text,
  created_at  timestamptz default now()
);

alter table categories    enable row level security;
alter table transactions  enable row level security;

create policy "users_own_categories"
  on categories for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "users_own_transactions"
  on transactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

Copy the contents and run it in **Supabase Dashboard → SQL Editor → New query → Run**.

- [ ] **Step 2: Create .env.local.example**

```bash
# .env.local.example
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

- [ ] **Step 3: Create .env.local with real values**

Copy `.env.local.example` to `.env.local` and fill in your Supabase Project URL and anon key from Supabase Dashboard → Settings → API.

```bash
# Do NOT commit this file — it's already in .gitignore
```

- [ ] **Step 4: Create lib/supabase/client.ts**

```typescript
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 5: Create lib/supabase/server.ts**

```typescript
// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // setAll called from a Server Component — cookies cannot be set here.
            // This is expected and safe to ignore.
          }
        },
      },
    }
  )
}
```

- [ ] **Step 6: Create middleware.ts**

```typescript
// middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isLoginPage = request.nextUrl.pathname.startsWith('/login')

  if (!user && !isLoginPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user && isLoginPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

- [ ] **Step 7: Commit**

```bash
git add supabase/schema.sql lib/supabase/ middleware.ts .env.local.example
git commit -m "feat: add Supabase clients, schema, and auth middleware"
```

---

## Task 6: Server Actions

**Files:**
- Create: `lib/actions/categories.ts`
- Create: `lib/actions/transactions.ts`

- [ ] **Step 1: Create lib/actions/categories.ts**

```typescript
// lib/actions/categories.ts
'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function getCategories() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data
}

export async function addCategory(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')

  const { error } = await supabase.from('categories').insert({
    user_id: user.id,
    label: formData.get('label') as string,
    icon: formData.get('icon') as string,
    color: formData.get('color') as string,
  })

  if (error) throw error
  revalidatePath('/categories')
  revalidatePath('/dashboard')
}

export async function deleteCategory(categoryId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')

  const { count } = await supabase
    .from('transactions')
    .select('*', { count: 'exact', head: true })
    .eq('category_id', categoryId)

  if (count && count > 0) {
    throw new Error(
      `No puedes eliminar esta categoría: tiene ${count} transacción(es) asociada(s).`
    )
  }

  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', categoryId)
    .eq('user_id', user.id)

  if (error) throw error
  revalidatePath('/categories')
  revalidatePath('/dashboard')
}
```

- [ ] **Step 2: Create lib/actions/transactions.ts**

```typescript
// lib/actions/transactions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function addTransaction(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')

  const { error } = await supabase.from('transactions').insert({
    user_id: user.id,
    type: formData.get('type') as string,
    category_id: formData.get('category_id') as string,
    amount: parseFloat(formData.get('amount') as string),
    date: formData.get('date') as string,
    note: (formData.get('note') as string) || null,
  })

  if (error) throw error
  revalidatePath('/dashboard')
  revalidatePath('/history')
  revalidatePath('/summary')
}

export async function deleteTransaction(transactionId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')

  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', transactionId)
    .eq('user_id', user.id)

  if (error) throw error
  revalidatePath('/dashboard')
  revalidatePath('/history')
  revalidatePath('/summary')
}
```

- [ ] **Step 3: Commit**

```bash
git add lib/actions/
git commit -m "feat: add Server Actions for transactions and categories"
```

---

## Task 7: Authentication Pages

**Files:**
- Create: `app/(auth)/login/page.tsx`
- Create: `app/(auth)/login/actions.ts`
- Create: `app/page.tsx`

- [ ] **Step 1: Create login Server Action**

```typescript
// app/(auth)/login/actions.ts
'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function login(formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  })

  if (error) {
    redirect('/login?error=Credenciales+incorrectas')
  }

  redirect('/dashboard')
}
```

- [ ] **Step 2: Create login page**

```tsx
// app/(auth)/login/page.tsx
import { login } from './actions'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

interface Props {
  searchParams: { error?: string }
}

export default function LoginPage({ searchParams }: Props) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Finance Tracker</CardTitle>
          <CardDescription>Inicia sesión para continuar</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={login} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="tu@email.com"
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
              />
            </div>
            {searchParams.error && (
              <p className="text-sm text-destructive text-center">
                {searchParams.error}
              </p>
            )}
            <Button type="submit" className="w-full">
              Iniciar sesión
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 3: Create root redirect**

```tsx
// app/page.tsx
import { redirect } from 'next/navigation'

export default function Home() {
  redirect('/dashboard')
}
```

- [ ] **Step 4: Commit**

```bash
git add app/
git commit -m "feat: add login page and auth Server Action"
```

---

## Task 8: App Shell — Layouts, Sidebar, Header, Dark Mode

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css` (dark mode custom colors)
- Create: `app/(app)/layout.tsx`
- Create: `components/layout/ThemeProvider.tsx`
- Create: `components/layout/ThemeToggle.tsx`
- Create: `components/layout/Sidebar.tsx`
- Create: `components/layout/Header.tsx`

- [ ] **Step 1: Create ThemeProvider**

```tsx
// components/layout/ThemeProvider.tsx
'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type { ThemeProviderProps } from 'next-themes/dist/types'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
```

- [ ] **Step 2: Update root layout**

Replace the contents of `app/layout.tsx` with:

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/layout/ThemeProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Finance Tracker',
  description: 'Seguimiento de finanzas personales',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Add custom dark mode CSS variables to globals.css**

Open `app/globals.css`. Find the `.dark` block and replace the color variable values with:

```css
.dark {
  --background: 222 15% 8%;
  --foreground: 210 40% 95%;
  --card: 226 20% 13%;
  --card-foreground: 210 40% 95%;
  --popover: 226 20% 13%;
  --popover-foreground: 210 40% 95%;
  --primary: 239 84% 67%;
  --primary-foreground: 0 0% 100%;
  --secondary: 226 18% 18%;
  --secondary-foreground: 210 40% 95%;
  --muted: 226 18% 18%;
  --muted-foreground: 215 20% 60%;
  --accent: 226 18% 18%;
  --accent-foreground: 210 40% 95%;
  --destructive: 0 84% 60%;
  --destructive-foreground: 0 0% 100%;
  --border: 226 18% 20%;
  --input: 226 18% 20%;
  --ring: 239 84% 67%;
}
```

- [ ] **Step 4: Create ThemeToggle**

```tsx
// components/layout/ThemeToggle.tsx
'use client'

import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])
  if (!mounted) return <div className="w-9 h-9" />

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </Button>
  )
}
```

- [ ] **Step 5: Create Sidebar**

```tsx
// components/layout/Sidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/history', label: 'Historial', icon: '📋' },
  { href: '/summary', label: 'Resumen', icon: '📈' },
  { href: '/categories', label: 'Categorías', icon: '⚙️' },
  { href: '/investments', label: 'Inversiones', icon: '💼' },
]

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname()

  return (
    <aside
      className={cn(
        'w-60 border-r border-border flex flex-col p-4 shrink-0',
        className
      )}
    >
      <div className="mb-8 px-2">
        <h1 className="text-lg font-bold text-primary">Finance Tracker</h1>
      </div>
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              pathname === item.href
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            )}
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
```

- [ ] **Step 6: Create Header**

```tsx
// components/layout/Header.tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from './ThemeToggle'

async function logout() {
  'use server'
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export function Header() {
  return (
    <header className="h-14 border-b border-border flex items-center justify-end px-4 md:px-6 gap-2 shrink-0">
      <ThemeToggle />
      <form action={logout}>
        <Button variant="ghost" size="sm" type="submit">
          Salir
        </Button>
      </form>
    </header>
  )
}
```

- [ ] **Step 7: Create app group layout**

```tsx
// app/(app)/layout.tsx
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar className="hidden md:flex" />
      <div className="flex flex-col flex-1 min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
```

- [ ] **Step 8: Start dev server and verify login page renders**

```bash
pnpm dev
```

Open http://localhost:3000 in browser. You should be redirected to `/login`. The login form should render with the dark background. Stop the server with Ctrl+C.

- [ ] **Step 9: Commit**

```bash
git add app/ components/layout/
git commit -m "feat: add app shell with sidebar, header, and dark mode"
```

---

## Task 9: Categories Page

**Files:**
- Create: `app/(app)/categories/page.tsx`
- Create: `components/categories/CategoryList.tsx`
- Create: `components/categories/CategoryCard.tsx`
- Create: `components/categories/AddCategoryForm.tsx`

- [ ] **Step 1: Create CategoryCard**

```tsx
// components/categories/CategoryCard.tsx
'use client'

import { useState } from 'react'
import { Category } from '@/types'
import { Button } from '@/components/ui/button'
import { deleteCategory } from '@/lib/actions/categories'

interface CategoryCardProps {
  category: Category
}

export function CategoryCard({ category }: CategoryCardProps) {
  const [error, setError] = useState<string | null>(null)

  async function handleDelete() {
    setError(null)
    try {
      await deleteCategory(category.id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al eliminar')
    }
  }

  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-border">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{category.icon}</span>
        <div>
          <p className="font-medium text-sm">{category.label}</p>
          {error && <p className="text-xs text-destructive mt-0.5">{error}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div
          className="w-4 h-4 rounded-full border border-border"
          style={{ backgroundColor: category.color }}
        />
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={handleDelete}
        >
          ×
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create CategoryList**

```tsx
// components/categories/CategoryList.tsx
import { Category } from '@/types'
import { CategoryCard } from './CategoryCard'

interface CategoryListProps {
  categories: Category[]
}

export function CategoryList({ categories }: CategoryListProps) {
  if (categories.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-6">
        No hay categorías. Crea la primera.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {categories.map((cat) => (
        <CategoryCard key={cat.id} category={cat} />
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Create AddCategoryForm**

```tsx
// components/categories/AddCategoryForm.tsx
'use client'

import { useRef } from 'react'
import { addCategory } from '@/lib/actions/categories'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

export function AddCategoryForm() {
  const formRef = useRef<HTMLFormElement>(null)

  async function handleSubmit(formData: FormData) {
    await addCategory(formData)
    formRef.current?.reset()
  }

  return (
    <form ref={formRef} action={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="cat-label">Nombre</Label>
        <Input id="cat-label" name="label" required placeholder="Educación" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cat-icon">Icono (emoji)</Label>
        <Input
          id="cat-icon"
          name="icon"
          required
          placeholder="📚"
          maxLength={4}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cat-color">Color</Label>
        <Input
          id="cat-color"
          name="color"
          type="color"
          required
          defaultValue="#6366f1"
          className="h-10 w-full cursor-pointer"
        />
      </div>
      <Button type="submit" className="w-full">
        Crear categoría
      </Button>
    </form>
  )
}
```

- [ ] **Step 4: Create categories page**

```tsx
// app/(app)/categories/page.tsx
import { getCategories } from '@/lib/actions/categories'
import { CategoryList } from '@/components/categories/CategoryList'
import { AddCategoryForm } from '@/components/categories/AddCategoryForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function CategoriesPage() {
  const categories = await getCategories()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Categorías</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tus categorías</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryList categories={categories} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nueva categoría</CardTitle>
          </CardHeader>
          <CardContent>
            <AddCategoryForm />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add app/(app)/categories/ components/categories/
git commit -m "feat: add categories management page"
```

---

## Task 10: Transaction Components

**Files:**
- Create: `components/transactions/AddTransactionSheet.tsx`
- Create: `components/transactions/TransactionItem.tsx`
- Create: `components/transactions/TransactionList.tsx`

- [ ] **Step 1: Create AddTransactionSheet**

```tsx
// components/transactions/AddTransactionSheet.tsx
'use client'

import { useState } from 'react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { addTransaction } from '@/lib/actions/transactions'
import { Category } from '@/types'

interface AddTransactionSheetProps {
  categories: Category[]
}

export function AddTransactionSheet({ categories }: AddTransactionSheetProps) {
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [categoryId, setCategoryId] = useState<string>('')

  async function handleSubmit(formData: FormData) {
    formData.set('type', type)
    formData.set('category_id', categoryId)
    await addTransaction(formData)
    setOpen(false)
    setCategoryId('')
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>+ Añadir</Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Nueva transacción</SheetTitle>
        </SheetHeader>
        <form action={handleSubmit} className="mt-6 space-y-5">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={type === 'expense' ? 'default' : 'outline'}
              className="flex-1"
              onClick={() => setType('expense')}
            >
              Gasto
            </Button>
            <Button
              type="button"
              variant={type === 'income' ? 'default' : 'outline'}
              className="flex-1"
              onClick={() => setType('income')}
            >
              Ingreso
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Importe (€)</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <Label>Categoría</Label>
            <Select value={categoryId} onValueChange={setCategoryId} required>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.icon} {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Fecha</Label>
            <Input
              id="date"
              name="date"
              type="date"
              required
              defaultValue={today}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Nota (opcional)</Label>
            <Input
              id="note"
              name="note"
              type="text"
              placeholder="Descripción..."
            />
          </div>

          <Button type="submit" className="w-full">
            Guardar
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  )
}
```

- [ ] **Step 2: Create TransactionItem**

```tsx
// components/transactions/TransactionItem.tsx
'use client'

import { Transaction } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDate } from '@/lib/utils'
import { deleteTransaction } from '@/lib/actions/transactions'
import { cn } from '@/lib/utils'

interface TransactionItemProps {
  transaction: Transaction
}

export function TransactionItem({ transaction }: TransactionItemProps) {
  const category = transaction.categories

  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-3">
        <span className="text-2xl shrink-0">{category?.icon ?? '📦'}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              style={{
                borderColor: category?.color ?? '#94a3b8',
                color: category?.color ?? '#94a3b8',
              }}
              className="text-xs"
            >
              {category?.label ?? 'Sin categoría'}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {formatDate(transaction.date)}
            </span>
          </div>
          {transaction.note && (
            <p className="text-sm text-muted-foreground truncate mt-0.5">
              {transaction.note}
            </p>
          )}
        </div>
        <span
          className={cn(
            'font-semibold text-sm shrink-0',
            transaction.type === 'income' ? 'text-green-500' : 'text-red-500'
          )}
        >
          {transaction.type === 'income' ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </span>
        <form action={deleteTransaction.bind(null, transaction.id)}>
          <Button
            variant="ghost"
            size="icon"
            type="submit"
            className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
          >
            ×
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 3: Create TransactionList**

```tsx
// components/transactions/TransactionList.tsx
import { Transaction } from '@/types'
import { TransactionItem } from './TransactionItem'

interface TransactionListProps {
  transactions: Transaction[]
}

export function TransactionList({ transactions }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        No hay transacciones en este período
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {transactions.map((tx) => (
        <TransactionItem key={tx.id} transaction={tx} />
      ))}
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add components/transactions/
git commit -m "feat: add transaction components (Sheet, List, Item)"
```

---

## Task 11: History Page

**Files:**
- Create: `components/shared/MonthFilter.tsx`
- Create: `components/transactions/TransactionFilters.tsx`
- Create: `app/(app)/history/page.tsx`

- [ ] **Step 1: Create MonthFilter (reusable)**

```tsx
// components/shared/MonthFilter.tsx
'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getLastNMonths } from '@/lib/utils'

interface MonthFilterProps {
  currentMonth: string
}

export function MonthFilter({ currentMonth }: MonthFilterProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const months = getLastNMonths(12)

  function onChange(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('month', value)
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <Select value={currentMonth} onValueChange={onChange}>
      <SelectTrigger className="w-52 capitalize">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {months.map((m) => (
          <SelectItem key={m.value} value={m.value} className="capitalize">
            {m.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
```

- [ ] **Step 2: Create TransactionFilters**

```tsx
// components/transactions/TransactionFilters.tsx
'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { MonthFilter } from '@/components/shared/MonthFilter'
import { Category } from '@/types'
import { cn } from '@/lib/utils'

interface TransactionFiltersProps {
  categories: Category[]
  currentMonth: string
}

export function TransactionFilters({
  categories,
  currentMonth,
}: TransactionFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const selectedCategory = searchParams.get('category') ?? ''

  function setCategoryFilter(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set('category', value)
    else params.delete('category')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex flex-col gap-3">
      <MonthFilter currentMonth={currentMonth} />
      <div className="flex flex-wrap gap-2">
        <Button
          variant={!selectedCategory ? 'default' : 'outline'}
          size="sm"
          onClick={() => setCategoryFilter('')}
        >
          Todas
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat.id}
            variant={selectedCategory === cat.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => setCategoryFilter(cat.id)}
            style={
              selectedCategory === cat.id
                ? { backgroundColor: cat.color, borderColor: cat.color }
                : { borderColor: cat.color, color: cat.color }
            }
          >
            {cat.icon} {cat.label}
          </Button>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create history page**

```tsx
// app/(app)/history/page.tsx
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getCategories } from '@/lib/actions/categories'
import { TransactionList } from '@/components/transactions/TransactionList'
import { TransactionFilters } from '@/components/transactions/TransactionFilters'
import { AddTransactionSheet } from '@/components/transactions/AddTransactionSheet'

interface Props {
  searchParams: { month?: string; category?: string }
}

export default async function HistoryPage({ searchParams }: Props) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const categories = await getCategories()
  const currentMonth =
    searchParams.month ?? new Date().toISOString().slice(0, 7)
  const [year, month] = currentMonth.split('-')
  const monthStart = `${year}-${month}-01`
  const monthEnd = new Date(
    parseInt(year),
    parseInt(month),
    0
  )
    .toISOString()
    .split('T')[0]

  let query = supabase
    .from('transactions')
    .select('*, categories(*)')
    .eq('user_id', user!.id)
    .gte('date', monthStart)
    .lte('date', monthEnd)
    .order('date', { ascending: false })

  if (searchParams.category) {
    query = query.eq('category_id', searchParams.category)
  }

  const { data: transactions } = await query

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Historial</h1>
        <AddTransactionSheet categories={categories} />
      </div>
      <Suspense fallback={<div className="h-16 animate-pulse bg-muted rounded-lg" />}>
        <TransactionFilters
          categories={categories}
          currentMonth={currentMonth}
        />
      </Suspense>
      <TransactionList transactions={transactions ?? []} />
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add components/shared/ components/transactions/TransactionFilters.tsx app/(app)/history/
git commit -m "feat: add history page with month and category filters"
```

---

## Task 12: Dashboard — Metrics and Charts

**Files:**
- Create: `components/dashboard/MetricCard.tsx`
- Create: `components/dashboard/ExpenseDonutChart.tsx`
- Create: `components/dashboard/IncomeExpenseBarChart.tsx`
- Create: `components/dashboard/BalanceLineChart.tsx`
- Create: `app/(app)/dashboard/page.tsx`

- [ ] **Step 1: Create MetricCard**

```tsx
// components/dashboard/MetricCard.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface MetricCardProps {
  title: string
  value: string
  subtitle?: string
  trend?: 'positive' | 'negative' | 'neutral'
}

export function MetricCard({
  title,
  value,
  subtitle,
  trend = 'neutral',
}: MetricCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div
          className={cn(
            'text-2xl font-bold',
            trend === 'positive' && 'text-green-500',
            trend === 'negative' && 'text-red-500',
            trend === 'neutral' && 'text-foreground'
          )}
        >
          {value}
        </div>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Create ExpenseDonutChart**

```tsx
// components/dashboard/ExpenseDonutChart.tsx
'use client'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Category } from '@/types'
import { formatCurrency } from '@/lib/utils'

interface DonutEntry {
  category: Category
  amount: number
}

interface ExpenseDonutChartProps {
  data: DonutEntry[]
}

export function ExpenseDonutChart({ data }: ExpenseDonutChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
        Sin gastos este mes
      </div>
    )
  }

  const chartData = data.map((d) => ({
    name: `${d.category.icon} ${d.category.label}`,
    value: d.amount,
    color: d.category.color,
  }))

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={2}
          dataKey="value"
        >
          {chartData.map((entry, index) => (
            <Cell key={index} fill={entry.color} strokeWidth={0} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number) => [formatCurrency(value), 'Importe']}
          contentStyle={{ fontSize: 12 }}
        />
        <Legend iconType="circle" iconSize={10} />
      </PieChart>
    </ResponsiveContainer>
  )
}
```

- [ ] **Step 3: Create IncomeExpenseBarChart**

```tsx
// components/dashboard/IncomeExpenseBarChart.tsx
'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { formatCurrency } from '@/lib/utils'

interface MonthlyData {
  month: string
  income: number
  expenses: number
}

interface IncomeExpenseBarChartProps {
  data: MonthlyData[]
}

export function IncomeExpenseBarChart({ data }: IncomeExpenseBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tickFormatter={(v) => `${v}€`} tick={{ fontSize: 11 }} width={55} />
        <Tooltip
          formatter={(value: number) => formatCurrency(value)}
          contentStyle={{ fontSize: 12 }}
        />
        <Legend iconType="square" iconSize={10} />
        <Bar
          dataKey="income"
          name="Ingresos"
          fill="#22c55e"
          radius={[4, 4, 0, 0]}
        />
        <Bar
          dataKey="expenses"
          name="Gastos"
          fill="#ef4444"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
```

- [ ] **Step 4: Create BalanceLineChart**

```tsx
// components/dashboard/BalanceLineChart.tsx
'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { formatCurrency } from '@/lib/utils'

interface BalancePoint {
  month: string
  balance: number
}

interface BalanceLineChartProps {
  data: BalancePoint[]
}

export function BalanceLineChart({ data }: BalanceLineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tickFormatter={(v) => `${v}€`} tick={{ fontSize: 11 }} width={65} />
        <Tooltip
          formatter={(value: number) => [formatCurrency(value), 'Balance']}
          contentStyle={{ fontSize: 12 }}
        />
        <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="4 4" />
        <Line
          type="monotone"
          dataKey="balance"
          name="Balance"
          stroke="#6366f1"
          strokeWidth={2}
          dot={{ fill: '#6366f1', r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
```

- [ ] **Step 5: Create dashboard page**

```tsx
// app/(app)/dashboard/page.tsx
import { createClient } from '@/lib/supabase/server'
import { getCategories } from '@/lib/actions/categories'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { ExpenseDonutChart } from '@/components/dashboard/ExpenseDonutChart'
import { IncomeExpenseBarChart } from '@/components/dashboard/IncomeExpenseBarChart'
import { BalanceLineChart } from '@/components/dashboard/BalanceLineChart'
import { AddTransactionSheet } from '@/components/transactions/AddTransactionSheet'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { calculateMetrics, groupByMonth } from '@/lib/metrics'
import { formatCurrency } from '@/lib/utils'
import { Category, Transaction } from '@/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const now = new Date()
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    .toISOString()
    .split('T')[0]

  const sixMonthsAgo = new Date()
  sixMonthsAgo.setDate(1)
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
  const sixMonthsAgoStr = sixMonthsAgo.toISOString().split('T')[0]

  const [{ data: currentMonthTx }, { data: allTx }, categories] =
    await Promise.all([
      supabase
        .from('transactions')
        .select('*, categories(*)')
        .eq('user_id', user!.id)
        .gte('date', monthStart)
        .lte('date', monthEnd),
      supabase
        .from('transactions')
        .select('*, categories(*)')
        .eq('user_id', user!.id)
        .gte('date', sixMonthsAgoStr)
        .order('date', { ascending: true }),
      getCategories(),
    ])

  const metrics = calculateMetrics((currentMonthTx as Transaction[]) ?? [])
  const byMonth = groupByMonth((allTx as Transaction[]) ?? [])

  const monthlyBarData = Object.entries(byMonth).map(([month, data]) => ({
    month: new Date(month + '-01').toLocaleDateString('es-ES', {
      month: 'short',
      year: '2-digit',
    }),
    income: data.income,
    expenses: data.expenses,
  }))

  const monthlyBalanceData = Object.entries(byMonth).map(([month, data], i, arr) => ({
    month: new Date(month + '-01').toLocaleDateString('es-ES', {
      month: 'short',
      year: '2-digit',
    }),
    balance: arr
      .slice(0, i + 1)
      .reduce((sum, [, d]) => sum + d.income - d.expenses, 0),
  }))

  const donutData = Object.values(
    ((currentMonthTx as Transaction[]) ?? [])
      .filter((t) => t.type === 'expense')
      .reduce(
        (acc, t) => {
          const catId = t.category_id
          if (!acc[catId])
            acc[catId] = { category: t.categories as Category, amount: 0 }
          acc[catId].amount += t.amount
          return acc
        },
        {} as Record<string, { category: Category; amount: number }>
      )
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <AddTransactionSheet categories={categories} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          title="Ingresos del mes"
          value={formatCurrency(metrics.totalIncome)}
          trend="positive"
        />
        <MetricCard
          title="Gastos del mes"
          value={formatCurrency(metrics.totalExpenses)}
          trend="negative"
        />
        <MetricCard
          title="Balance libre"
          value={formatCurrency(metrics.freeBalance)}
          trend={metrics.freeBalance >= 0 ? 'positive' : 'negative'}
        />
        <MetricCard
          title="Tasa de ahorro"
          value={`${metrics.savingsRate.toFixed(1)}%`}
          subtitle="del ingreso total"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              Distribución de gastos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ExpenseDonutChart data={donutData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              Ingresos vs Gastos — últimos 6 meses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <IncomeExpenseBarChart data={monthlyBarData} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">
            Evolución del balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <BalanceLineChart data={monthlyBalanceData} />
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 6: Commit**

```bash
git add components/dashboard/ app/(app)/dashboard/
git commit -m "feat: add dashboard with metrics cards and three charts"
```

---

## Task 13: Summary Page

**Files:**
- Create: `components/summary/TotalSection.tsx`
- Create: `app/(app)/summary/page.tsx`

- [ ] **Step 1: Create TotalSection**

```tsx
// components/summary/TotalSection.tsx
import { Transaction } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface TotalSectionProps {
  title: string
  total: number
  transactions: Transaction[]
  type: 'income' | 'expense'
}

export function TotalSection({
  title,
  total,
  transactions,
  type,
}: TotalSectionProps) {
  const isIncome = type === 'income'

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          {title}
        </CardTitle>
        <p
          className={cn(
            'text-3xl font-bold',
            isIncome ? 'text-green-500' : 'text-red-500'
          )}
        >
          {isIncome ? '+' : '-'}
          {formatCurrency(total)}
        </p>
      </CardHeader>
      <CardContent className="space-y-0">
        {transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Sin registros
          </p>
        ) : (
          <div className="divide-y divide-border">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between py-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{tx.categories?.icon ?? '📦'}</span>
                  <div>
                    <p className="text-sm font-medium">
                      {tx.categories?.label ?? 'Sin categoría'}
                    </p>
                    {tx.note && (
                      <p className="text-xs text-muted-foreground">{tx.note}</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={cn(
                      'text-sm font-semibold',
                      isIncome ? 'text-green-500' : 'text-red-500'
                    )}
                  >
                    {isIncome ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(tx.date)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Create summary page**

```tsx
// app/(app)/summary/page.tsx
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { TotalSection } from '@/components/summary/TotalSection'
import { MonthFilter } from '@/components/shared/MonthFilter'
import { Transaction } from '@/types'

interface Props {
  searchParams: { month?: string }
}

export default async function SummaryPage({ searchParams }: Props) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const currentMonth =
    searchParams.month ?? new Date().toISOString().slice(0, 7)
  const [year, month] = currentMonth.split('-')
  const monthStart = `${year}-${month}-01`
  const monthEnd = new Date(parseInt(year), parseInt(month), 0)
    .toISOString()
    .split('T')[0]

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*, categories(*)')
    .eq('user_id', user!.id)
    .gte('date', monthStart)
    .lte('date', monthEnd)
    .order('date', { ascending: false })

  const allTx = (transactions as Transaction[]) ?? []
  const incomeTx = allTx.filter((t) => t.type === 'income')
  const expenseTx = allTx.filter((t) => t.type === 'expense')
  const totalIncome = incomeTx.reduce((sum, t) => sum + t.amount, 0)
  const totalExpenses = expenseTx.reduce((sum, t) => sum + t.amount, 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Resumen</h1>
      </div>
      <Suspense fallback={<div className="h-10 animate-pulse bg-muted rounded-lg w-52" />}>
        <MonthFilter currentMonth={currentMonth} />
      </Suspense>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TotalSection
          title="Ingresos"
          total={totalIncome}
          transactions={incomeTx}
          type="income"
        />
        <TotalSection
          title="Gastos"
          total={totalExpenses}
          transactions={expenseTx}
          type="expense"
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/summary/ app/(app)/summary/
git commit -m "feat: add summary page with income and expense totals"
```

---

## Task 14: Investments Placeholder

**Files:**
- Create: `app/(app)/investments/page.tsx`

- [ ] **Step 1: Create investments page**

```tsx
// app/(app)/investments/page.tsx
import { Card, CardContent } from '@/components/ui/card'

export default function InvestmentsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Inversiones</h1>
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <span className="text-6xl">💼</span>
          <h2 className="text-xl font-semibold">Próximamente</h2>
          <p className="text-muted-foreground max-w-sm text-sm">
            La sección de inversiones está en desarrollo. Aquí podrás gestionar
            tu cartera y hacer seguimiento de tus activos.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/(app)/investments/
git commit -m "feat: add investments placeholder page"
```

---

## Task 15: Seed Script

**Files:**
- Create: `scripts/seed.ts`

- [ ] **Step 1: Create scripts/seed.ts**

```typescript
// scripts/seed.ts
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

const DEFAULT_CATEGORIES = [
  { label: 'Alquiler',      icon: '🏠', color: '#6366f1' },
  { label: 'Comida',        icon: '🍽️', color: '#f59e0b' },
  { label: 'Transporte',    icon: '🚗', color: '#3b82f6' },
  { label: 'Suscripciones', icon: '📱', color: '#8b5cf6' },
  { label: 'Gimnasio',      icon: '💪', color: '#22c55e' },
  { label: 'Ocio',          icon: '🎮', color: '#ec4899' },
  { label: 'Otros',         icon: '📦', color: '#94a3b8' },
]

async function seed() {
  const email = process.argv[2]
  const password = process.argv[3]

  if (!email || !password) {
    console.error('Usage: pnpm seed <email> <password>')
    process.exit(1)
  }

  console.log('🔐 Signing in...')
  const {
    data: { user },
    error: signInError,
  } = await supabase.auth.signInWithPassword({ email, password })

  if (signInError || !user) {
    console.error('❌ Sign in failed:', signInError?.message)
    process.exit(1)
  }
  console.log('✓ Signed in as', user.email)

  // Clear existing data for this user
  await supabase.from('transactions').delete().eq('user_id', user.id)
  await supabase.from('categories').delete().eq('user_id', user.id)

  // Create categories
  const { data: categories, error: catError } = await supabase
    .from('categories')
    .insert(DEFAULT_CATEGORIES.map((c) => ({ ...c, user_id: user.id })))
    .select()

  if (catError || !categories) {
    console.error('❌ Categories error:', catError)
    process.exit(1)
  }
  console.log(`✓ Created ${categories.length} categories`)

  const catMap = Object.fromEntries(categories.map((c) => [c.label, c.id]))

  // Seed 3 months of transactions
  const transactions = []
  for (let i = 2; i >= 0; i--) {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - i)
    const monthStr = d.toISOString().split('T')[0]

    transactions.push(
      { user_id: user.id, type: 'income',  category_id: catMap['Otros'],         amount: 1975, date: monthStr, note: 'Salario' },
      { user_id: user.id, type: 'expense', category_id: catMap['Alquiler'],       amount: 600,  date: monthStr, note: null },
      { user_id: user.id, type: 'expense', category_id: catMap['Comida'],         amount: 275,  date: monthStr, note: null },
      { user_id: user.id, type: 'expense', category_id: catMap['Transporte'],     amount: 125,  date: monthStr, note: 'Gasolina' },
      { user_id: user.id, type: 'expense', category_id: catMap['Gimnasio'],       amount: 60,   date: monthStr, note: null },
      { user_id: user.id, type: 'expense', category_id: catMap['Suscripciones'],  amount: 42,   date: monthStr, note: null },
    )
  }

  const { error: txError } = await supabase.from('transactions').insert(transactions)
  if (txError) {
    console.error('❌ Transactions error:', txError)
    process.exit(1)
  }
  console.log(`✓ Created ${transactions.length} transactions (3 months)`)
  console.log('\n🌱 Seed complete! Balance libre: 873€/mes · Tasa de ahorro: 44%')
}

seed()
```

- [ ] **Step 2: Run the seed script**

```bash
pnpm seed your@email.com yourpassword
```

Replace with the email and password you created in Supabase Dashboard (Prerequisites).

Expected output:
```
🔐 Signing in...
✓ Signed in as your@email.com
✓ Created 7 categories
✓ Created 18 transactions (3 months)

🌱 Seed complete! Balance libre: 873€/mes · Tasa de ahorro: 44%
```

- [ ] **Step 3: Start dev server and verify dashboard shows data**

```bash
pnpm dev
```

Open http://localhost:3000 → login → dashboard should show 4 metric cards and 3 charts with real data. Stop the server with Ctrl+C.

- [ ] **Step 4: Commit**

```bash
git add scripts/seed.ts
git commit -m "feat: add seed script with 3 months of example data"
```

---

## Task 16: Deploy Config and README

**Files:**
- Create: `vercel.json`
- Modify: `.env.local.example` (already created — verify it exists)
- Create: `README.md`

- [ ] **Step 1: Create vercel.json**

```json
{
  "framework": "nextjs"
}
```

Save as `vercel.json` at the project root.

- [ ] **Step 2: Create README.md**

```markdown
# Finance Tracker

Personal finance tracker built with Next.js 14, Supabase, shadcn/ui, and Recharts.

## Features

- Dashboard with income, expenses, free balance, and savings rate
- Expense distribution donut chart, income vs expenses bar chart, balance line chart
- Transaction history with filters by month and category
- Add and delete transactions (income or expense)
- Custom category management (add / delete)
- Income and expense totals breakdown by month
- Dark mode by default, with light mode toggle
- Mobile-first responsive design

## Tech Stack

Next.js 14 · TypeScript · Tailwind CSS · shadcn/ui · Recharts · Supabase · Vercel

## Requirements

- Node.js 18+
- pnpm (`npm install -g pnpm`)
- A free [Supabase](https://supabase.com) account
- A free [Vercel](https://vercel.com) account (for deployment)

## Local Setup

### 1. Clone the repo

```bash
git clone https://github.com/<your-user>/finance-tracker
cd finance-tracker
pnpm install
```

### 2. Create a Supabase project

1. Go to https://supabase.com → New project
2. Settings → API → copy **Project URL** and **anon public key**

### 3. Run the database schema

In Supabase Dashboard → SQL Editor → New query, paste and run the contents of `supabase/schema.sql`.

### 4. Create your user

In Supabase Dashboard → Authentication → Users → Add user → enter your email and password.

### 5. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 6. Load example data (optional)

```bash
pnpm seed your@email.com yourpassword
```

This creates 7 categories and 3 months of recurring transactions so the dashboard renders with data immediately.

### 7. Start the dev server

```bash
pnpm dev
```

Open http://localhost:3000 and log in.

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to https://vercel.com → New Project → Import your `finance-tracker` repo
3. Add the two environment variables in the Vercel project settings
4. Deploy — Vercel detects Next.js automatically

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

## Running Tests

```bash
pnpm test
```

Tests cover utility functions (`formatCurrency`, `formatDate`, `getLastNMonths`) and all metrics calculations (`calculateMetrics`, `groupExpensesByCategory`, `groupByMonth`).
```

- [ ] **Step 3: Final commit and push**

```bash
git add vercel.json README.md .env.local.example
git commit -m "docs: add README, vercel.json, and env example"
git push origin main
```

- [ ] **Step 4: Verify all tests pass before claiming done**

```bash
pnpm test
```

Expected: All tests pass, no failures.

- [ ] **Step 5: Run a final build check**

```bash
pnpm build
```

Expected: Build completes with no errors. TypeScript errors would show here — fix any that appear before reporting done.

---

## Self-Review Checklist

- [x] **Auth**: login page + middleware + logout covered (Tasks 5, 6, 7, 8)
- [x] **Dashboard**: 4 metric cards + 3 charts + AddTransactionSheet (Task 12)
- [x] **History**: filters by month + category, delete transactions (Tasks 10, 11)
- [x] **Summary**: total income + list, total expenses + list, month filter (Task 13)
- [x] **Categories**: add + delete with guard against referenced categories (Tasks 6, 9)
- [x] **Investments placeholder**: (Task 14)
- [x] **Seed script**: 7 categories + 3 months of data (Task 15)
- [x] **Git**: semantic commits per feature, GitHub repo created (Task 1, every task)
- [x] **Vercel config**: vercel.json (Task 16)
- [x] **README**: full setup guide with env vars table (Task 16)
- [x] **Dark mode**: CSS vars overridden, next-themes with defaultTheme=dark (Task 8)
- [x] **Mobile-first**: 2-col grid on mobile → 4-col on desktop for metric cards (Task 12)
- [x] **TDD**: utils and metrics have failing-first tests (Tasks 3, 4)
- [x] **Types consistent**: `Transaction.categories` typed as `Category | null`, used same way in all components
