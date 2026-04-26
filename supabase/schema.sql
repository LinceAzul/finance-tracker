-- Run this in Supabase Dashboard → SQL Editor → New query → Run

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
