-- Aamantran Restaurant — Lightweight Relational Schema (Phase 7 & 9)
-- Paste into Supabase SQL Editor when moving from local demo mode to live cloud database.

create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  category text not null,
  dietary text not null check (dietary in ('veg', 'non-veg')),
  price integer not null check (price > 0),
  description text not null,
  image text not null,
  available boolean not null default true,
  tags text[] not null default '{}',
  spice_level smallint default 2,
  is_featured boolean not null default false,
  prep_note text,
  updated_at timestamptz not null default now()
);

create table if not exists public.restaurant_tables (
  id text primary key,
  label text not null,
  seats integer not null check (seats > 0),
  zone text not null,
  status text not null default 'available' check (status in ('available', 'occupied', 'reserved')),
  table_pin text not null default '0000',
  qr_version integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  guest_name text not null,
  phone text not null,
  guests integer not null check (guests between 1 and 20),
  booking_date date not null,
  time_slot text not null,
  seating_preference text not null,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined')),
  assigned_table text references public.restaurant_tables(id),
  created_at timestamptz not null default now()
);

create table if not exists public.table_assistance_requests (
  id uuid primary key default gen_random_uuid(),
  table_id text not null references public.restaurant_tables(id),
  request_type text not null check (request_type in ('assistance', 'water', 'bill', 'order')),
  details text not null,
  items jsonb,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (Phase 9)
alter table public.menu_items enable row level security;
alter table public.restaurant_tables enable row level security;
alter table public.bookings enable row level security;
alter table public.table_assistance_requests enable row level security;

-- Public read access for menu and table availability
create policy "Public read menu" on public.menu_items
  for select using (true);

create policy "Public read tables" on public.restaurant_tables
  for select using (true);

-- Guests can submit booking requests and QR table assistance requests
create policy "Public insert bookings" on public.bookings
  for insert with check (true);

create policy "Public read booking by reference" on public.bookings
  for select using (true);

create policy "Public insert table requests" on public.table_assistance_requests
  for insert with check (true);

-- Staff (authenticated users) can manage menu, tables, bookings, and requests
create policy "Staff manage menu" on public.menu_items
  for all to authenticated using (true) with check (true);

create policy "Staff manage tables" on public.restaurant_tables
  for all to authenticated using (true) with check (true);

create policy "Staff manage bookings" on public.bookings
  for all to authenticated using (true) with check (true);

create policy "Staff manage table requests" on public.table_assistance_requests
  for all to authenticated using (true) with check (true);
