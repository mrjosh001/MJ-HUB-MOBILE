-- IMPORTANT: Apply this migration to the dedicated MJ HUB Mobile Supabase project only.
-- Never apply it to the existing MJ HUB production project.
create extension if not exists pgcrypto;

create table if not exists public.mobile_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mobile_wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance_ngn numeric(14,2) not null default 0 check (balance_ngn >= 0),
  currency text not null default 'NGN' check (currency = 'NGN'),
  updated_at timestamptz not null default now()
);

create table if not exists public.mobile_esim_plans (
  id uuid primary key default gen_random_uuid(),
  provider_plan_id text unique,
  destination text not null,
  region text,
  data_allowance text not null,
  validity_days integer not null check (validity_days > 0),
  price_ngn numeric(14,2) not null check (price_ngn >= 0),
  plan_type text not null check (plan_type in ('travel_data','voice_sms')),
  fulfilment_method text not null check (fulfilment_method in ('api','manual')),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mobile_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  plan_id uuid references public.mobile_esim_plans(id) on delete restrict,
  order_ref text not null unique,
  status text not null default 'pending'
    check (status in ('pending','processing','active','completed','failed','cancelled','refunded')),
  fulfilment_method text not null check (fulfilment_method in ('api','manual')),
  amount_ngn numeric(14,2) not null check (amount_ngn >= 0),
  activation_code text,
  qr_code_url text,
  iccid text,
  provider_order_ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mobile_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  order_id uuid references public.mobile_orders(id) on delete set null,
  transaction_ref text not null unique,
  transaction_type text not null
    check (transaction_type in ('funding','purchase','refund','adjustment')),
  amount_ngn numeric(14,2) not null check (amount_ngn >= 0),
  status text not null default 'pending'
    check (status in ('pending','successful','failed','reversed')),
  description text,
  created_at timestamptz not null default now()
);

create index if not exists mobile_orders_user_created_idx
  on public.mobile_orders(user_id, created_at desc);
create index if not exists mobile_transactions_user_created_idx
  on public.mobile_transactions(user_id, created_at desc);
create index if not exists mobile_esim_plans_active_idx
  on public.mobile_esim_plans(is_active, destination);

alter table public.mobile_profiles enable row level security;
alter table public.mobile_wallets enable row level security;
alter table public.mobile_esim_plans enable row level security;
alter table public.mobile_orders enable row level security;
alter table public.mobile_transactions enable row level security;

drop policy if exists "Mobile users read own profile" on public.mobile_profiles;
create policy "Mobile users read own profile"
  on public.mobile_profiles for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Mobile users update own profile" on public.mobile_profiles;
create policy "Mobile users update own profile"
  on public.mobile_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Mobile users read own wallet" on public.mobile_wallets;
create policy "Mobile users read own wallet"
  on public.mobile_wallets for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Active Mobile plans are public" on public.mobile_esim_plans;
create policy "Active Mobile plans are public"
  on public.mobile_esim_plans for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Mobile users read own orders" on public.mobile_orders;
create policy "Mobile users read own orders"
  on public.mobile_orders for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Mobile users read own transactions" on public.mobile_transactions;
create policy "Mobile users read own transactions"
  on public.mobile_transactions for select to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.mobile_esim_plans to anon, authenticated;
grant select, update on public.mobile_profiles to authenticated;
grant select on public.mobile_wallets, public.mobile_orders, public.mobile_transactions to authenticated;

create or replace function public.handle_mobile_auth_user_created()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.mobile_profiles(user_id, full_name, phone_number)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'phone_number', '')
  )
  on conflict (user_id) do nothing;

  insert into public.mobile_wallets(user_id, balance_ngn)
  values (new.id, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_mobile_auth_user_created() from public, anon, authenticated;
drop trigger if exists on_mobile_auth_user_created on auth.users;
create trigger on_mobile_auth_user_created
after insert on auth.users
for each row execute function public.handle_mobile_auth_user_created();

-- Financial writes, plan activation, refunds and supplier fulfilment must be
-- performed by trusted server-side functions, never directly by browser clients.
