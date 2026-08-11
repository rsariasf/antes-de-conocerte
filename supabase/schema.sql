create extension if not exists pgcrypto;

create type public.family_plan as enum ('essential','personalized');
create type public.family_status as enum ('active','suspended','archived');
create type public.member_role as enum ('owner','parent');
create type public.product_priority as enum ('essential','useful','extra');
create type public.product_status as enum ('active','hidden','completed');
create type public.message_status as enum ('stored','approved','excluded');
create type public.capsule_mode as enum ('closed','supervised');

create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  status public.family_status not null default 'active',
  plan public.family_plan not null default 'essential',
  created_at timestamptz not null default now()
);

create table public.family_members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.member_role not null default 'parent',
  unique(family_id, user_id)
);

create table public.baby_profiles (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null unique references public.families(id) on delete cascade,
  name text,
  expected_birth_date date,
  birth_date date,
  photo_path text
);

create table public.page_settings (
  family_id uuid primary key references public.families(id) on delete cascade,
  theme text not null default 'sweet_wait',
  palette text not null default 'sunset',
  page_title text not null default 'Antes de conocerte',
  subtitle text not null default 'Ya hay muchas personas queriéndote.',
  welcome_text text,
  closing_text text,
  capsule_mode public.capsule_mode not null default 'supervised',
  search_indexing boolean not null default false,
  access_mode text not null default 'link',
  access_code_hash text
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  name text not null,
  icon text,
  position int not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  description text,
  image_path text,
  purchase_url text,
  quantity_needed int not null default 1 check (quantity_needed > 0),
  priority public.product_priority not null default 'useful',
  status public.product_status not null default 'active',
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  guest_name text not null,
  guest_last_name text,
  guest_email text,
  guest_phone text,
  quantity int not null default 1 check (quantity > 0),
  surprise boolean not null default false,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  reservation_id uuid references public.reservations(id) on delete set null,
  author_name text not null,
  author_email text,
  author_phone text,
  relationship text,
  message text not null check (char_length(message) <= 2000),
  status public.message_status not null default 'stored',
  created_at timestamptz not null default now()
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  title text not null,
  subtitle text,
  status text not null default 'draft',
  format text not null default 'pdf',
  created_at timestamptz not null default now()
);

create table public.book_messages (
  book_id uuid not null references public.books(id) on delete cascade,
  message_id uuid not null references public.messages(id) on delete restrict,
  position int not null default 0,
  primary key(book_id, message_id)
);

create or replace function public.is_family_member(target_family uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.family_members fm
    where fm.family_id = target_family and fm.user_id = (select auth.uid())
  );
$$;

alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.baby_profiles enable row level security;
alter table public.page_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.reservations enable row level security;
alter table public.messages enable row level security;
alter table public.books enable row level security;
alter table public.book_messages enable row level security;

create policy "members read family" on public.families for select to authenticated using (public.is_family_member(id));
create policy "members read membership" on public.family_members for select to authenticated using (user_id = (select auth.uid()));
create policy "members manage baby profile" on public.baby_profiles for all to authenticated using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));
create policy "members manage settings" on public.page_settings for all to authenticated using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));
create policy "members manage categories" on public.categories for all to authenticated using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));
create policy "members manage products" on public.products for all to authenticated using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));
create policy "members read reservations" on public.reservations for select to authenticated using (public.is_family_member(family_id));
create policy "members read messages" on public.messages for select to authenticated using (public.is_family_member(family_id));
create policy "members update messages" on public.messages for update to authenticated using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));
create policy "members manage books" on public.books for all to authenticated using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));
create policy "members manage book messages" on public.book_messages for all to authenticated using (exists (select 1 from public.books b where b.id = book_id and public.is_family_member(b.family_id))) with check (exists (select 1 from public.books b where b.id = book_id and public.is_family_member(b.family_id)));

-- IMPORTANT: public gift reservation/message inserts should go through validated server-side actions/RPC,
-- not direct anonymous table access. This avoids exposing guest data and enables atomic stock checks.
