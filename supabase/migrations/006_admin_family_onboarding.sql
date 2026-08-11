
-- V7 · Onboarding de nuevas familias
-- Ejecutar una sola vez en Supabase SQL Editor.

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
  v_uid uuid := auth.uid();
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_slug text;
  v_family uuid;
  v_base text;
  v_n integer := 1;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  -- V7: el primer owner de Familia #001 actúa como administrador del servicio.
  if not exists (
    select 1
    from public.family_members fm
    join public.families f on f.id = fm.family_id
    where fm.user_id = v_uid
      and fm.role = 'owner'
      and f.slug = 'antes-de-conocerte'
  ) then
    raise exception 'ADMIN_REQUIRED';
  end if;

  if nullif(trim(p_name), '') is null then
    raise exception 'NAME_REQUIRED';
  end if;

  if nullif(trim(p_owner_email), '') is null then
    raise exception 'EMAIL_REQUIRED';
  end if;

  v_base := lower(trim(p_name));
  v_base := translate(v_base,
    'áéíóúüñÁÉÍÓÚÜÑ',
    'aeiouunAEIOUUN'
  );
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

  insert into public.baby_profiles(family_id)
  values (v_family);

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
