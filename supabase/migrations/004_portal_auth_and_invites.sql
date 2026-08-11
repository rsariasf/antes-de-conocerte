-- V4: autenticación del portal familiar + invitaciones de miembros.

create table if not exists public.family_invites (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  email text not null,
  role public.member_role not null default 'parent',
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists family_invites_family_email_uq
  on public.family_invites (family_id, lower(email));

alter table public.family_invites enable row level security;

drop policy if exists "members manage family invites" on public.family_invites;
create policy "members manage family invites"
  on public.family_invites
  for all
  to authenticated
  using (public.is_family_member(family_id))
  with check (public.is_family_member(family_id));

create index if not exists family_members_user_id_idx on public.family_members(user_id);
create index if not exists products_family_id_idx on public.products(family_id);
create index if not exists reservations_family_id_idx on public.reservations(family_id);
create index if not exists reservations_product_id_idx on public.reservations(product_id);
create index if not exists messages_family_id_idx on public.messages(family_id);

-- Un usuario autenticado puede reclamar únicamente invitaciones que coincidan
-- con el email verificado dentro de su JWT. No recibe permisos sobre otras familias.
create or replace function public.claim_my_family_invites()
returns table (family_id uuid, role public.member_role)
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_email text;
begin
  v_email := lower(coalesce(auth.jwt() ->> 'email', ''));

  if v_email = '' or auth.uid() is null then
    return;
  end if;

  insert into public.family_members (family_id, user_id, role)
  select fi.family_id, auth.uid(), fi.role
  from public.family_invites fi
  where lower(fi.email) = v_email
  on conflict (family_id, user_id) do nothing;

  update public.family_invites fi
  set accepted_at = coalesce(fi.accepted_at, now())
  where lower(fi.email) = v_email
    and exists (
      select 1
      from public.family_members fm
      where fm.family_id = fi.family_id
        and fm.user_id = auth.uid()
    );

  return query
    select fm.family_id, fm.role
    from public.family_members fm
    where fm.user_id = auth.uid();
end;
$$;

revoke all on function public.claim_my_family_invites() from public;
grant execute on function public.claim_my_family_invites() to authenticated;

-- Evita enlazar por error un producto de una familia con una categoría de otra.
create or replace function public.validate_product_category_family()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.category_id is not null and not exists (
    select 1 from public.categories c
    where c.id = new.category_id and c.family_id = new.family_id
  ) then
    raise exception 'La categoría no pertenece a la familia del producto';
  end if;
  return new;
end;
$$;

drop trigger if exists products_category_family_guard on public.products;
create trigger products_category_family_guard
before insert or update of family_id, category_id on public.products
for each row execute function public.validate_product_category_family();
