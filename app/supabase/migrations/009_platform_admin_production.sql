
-- V10 · Administración formal de plataforma + endurecimiento básico
-- Ejecutar una sola vez en Supabase SQL Editor.

create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.platform_admins enable row level security;

-- Nadie lee/escribe directamente esta tabla desde el cliente.
revoke all on public.platform_admins from anon, authenticated;

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.platform_admins pa
    where pa.user_id = auth.uid()
  );
$$;

revoke all on function public.is_platform_admin() from public;
grant execute on function public.is_platform_admin() to authenticated;

-- Bootstrap de una sola vez:
-- permite que el owner de Familia #001 se convierta en el primer admin
-- únicamente mientras no exista ningún platform_admin.
create or replace function public.bootstrap_first_platform_admin()
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if exists (select 1 from public.platform_admins) then
    return public.is_platform_admin();
  end if;

  if not exists (
    select 1
    from public.family_members fm
    join public.families f on f.id = fm.family_id
    where fm.user_id = v_uid
      and fm.role = 'owner'
      and f.slug = 'antes-de-conocerte'
  ) then
    raise exception 'BOOTSTRAP_NOT_ALLOWED';
  end if;

  insert into public.platform_admins(user_id)
  values (v_uid)
  on conflict do nothing;

  return true;
end;
$$;

revoke all on function public.bootstrap_first_platform_admin() from public;
grant execute on function public.bootstrap_first_platform_admin() to authenticated;

-- Reemplaza el permiso temporal de V7/V7.1 por el rol formal.
create or replace function public.admin_list_families()
returns table (
  id uuid,
  name text,
  slug text,
  status public.family_status,
  plan public.family_plan,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_platform_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  return query
  select f.id, f.name, f.slug, f.status, f.plan, f.created_at
  from public.families f
  order by f.created_at desc;
end;
$$;

revoke all on function public.admin_list_families() from public;
grant execute on function public.admin_list_families() to authenticated;

create or replace function public.admin_create_family(
  p_name text,
  p_owner_email text,
  p_plan public.family_plan default 'essential',
  p_theme text default 'sweet_wait',
  p_palette text default 'sunset'
)
returns table (
  family_id uuid,
  family_slug text
)
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_slug text;
  v_family uuid;
  v_base text;
  v_n integer := 1;
begin
  if not public.is_platform_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  if nullif(trim(p_name), '') is null then
    raise exception 'NAME_REQUIRED';
  end if;

  if nullif(trim(p_owner_email), '') is null then
    raise exception 'EMAIL_REQUIRED';
  end if;

  if p_plan = 'essential' then
    if p_theme not in ('sweet_wait','little_forest','among_clouds','dream_garden','little_adventure','first_stars') then
      raise exception 'INVALID_THEME';
    end if;
    if p_palette not in ('sunset','cotton_forest','april_sky','petals','honey_cinnamon','lavender') then
      raise exception 'INVALID_PALETTE';
    end if;
  end if;

  v_base := lower(trim(p_name));
  v_base := translate(v_base,'áéíóúüñÁÉÍÓÚÜÑ','aeiouunAEIOUUN');
  v_base := regexp_replace(v_base, '[^a-z0-9]+', '-', 'g');
  v_base := trim(both '-' from v_base);
  if v_base = '' then v_base := 'familia'; end if;

  v_slug := v_base;
  while exists (select 1 from public.families where slug = v_slug) loop
    v_n := v_n + 1;
    v_slug := v_base || '-' || v_n::text;
  end loop;

  insert into public.families(name, slug, status, plan)
  values (trim(p_name), v_slug, 'active', p_plan)
  returning id into v_family;

  insert into public.baby_profiles(family_id) values (v_family);

  insert into public.page_settings(
    family_id, theme, palette, page_title, subtitle,
    welcome_text, closing_text, capsule_mode, search_indexing, access_mode
  )
  values (
    v_family, p_theme, p_palette, 'Antes de conocerte',
    'Ya hay muchas personas queriéndote.',
    'Estamos preparando cada rinconcito para tu llegada. Si querés acompañarnos, elegimos algunas cositas que vamos a necesitar.',
    'Gracias por estar, por esperar y por regalar amor desde ahora.',
    'supervised', false, 'link'
  );

  insert into public.categories(family_id, name, icon, position)
  values
    (v_family, 'Habitación', '🛏️', 1),
    (v_family, 'Paseo', '🛒', 2),
    (v_family, 'Alimentación', '🍼', 3),
    (v_family, 'Baño', '🛁', 4),
    (v_family, 'Ropita', '👕', 5),
    (v_family, 'Cuidados', '🤎', 6),
    (v_family, 'Otros', '✨', 7);

  insert into public.family_invites(family_id, email, role)
  values (v_family, lower(trim(p_owner_email)), 'owner')
  on conflict do nothing;

  return query select v_family, v_slug;
end;
$$;

revoke all on function public.admin_create_family(text,text,public.family_plan,text,text) from public;
grant execute on function public.admin_create_family(text,text,public.family_plan,text,text) to authenticated;
