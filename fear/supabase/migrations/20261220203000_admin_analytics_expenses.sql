create table public.business_expenses (
  id uuid primary key default gen_random_uuid(),
  expense_date date not null default current_date,
  category text not null check (
    category in ('inventory', 'shipping', 'marketing', 'operations', 'other')
  ),
  description text not null check (
    length(btrim(description)) between 1 and 200
  ),
  amount_minor integer not null check (amount_minor > 0),
  currency text not null default 'ZAR' check (currency ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now()
);

create index business_expenses_expense_date_idx
  on public.business_expenses (expense_date desc);

alter table public.business_expenses enable row level security;

create policy "Store admins manage business expenses"
  on public.business_expenses for all to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

grant select, insert, update, delete
  on public.business_expenses to authenticated;
