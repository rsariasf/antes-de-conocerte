
-- V9 · Libro imprimible desde mensajes aprobados
-- Ejecutar una sola vez en Supabase SQL Editor.

create or replace function public.get_my_book_messages()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_family_id uuid;
  v_result jsonb;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  select fm.family_id
  into v_family_id
  from public.family_members fm
  where fm.user_id = v_uid
  order by case when fm.role = 'owner' then 0 else 1 end
  limit 1;

  if v_family_id is null then
    raise exception 'FAMILY_REQUIRED';
  end if;

  select jsonb_build_object(
    'family', jsonb_build_object(
      'id', f.id,
      'name', f.name,
      'slug', f.slug
    ),
    'settings', jsonb_build_object(
      'pageTitle', ps.page_title,
      'subtitle', ps.subtitle,
      'theme', ps.theme,
      'palette', ps.palette
    ),
    'baby', jsonb_build_object(
      'name', bp.name,
      'birthDate', bp.birth_date,
      'expectedBirthDate', bp.expected_birth_date
    ),
    'messages', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', m.id,
          'authorName', m.author_name,
          'relationship', m.relationship,
          'message', m.message,
          'createdAt', m.created_at
        )
        order by m.created_at asc
      )
      from public.messages m
      where m.family_id = v_family_id
        and m.status = 'approved'
    ), '[]'::jsonb)
  )
  into v_result
  from public.families f
  join public.page_settings ps on ps.family_id = f.id
  left join public.baby_profiles bp on bp.family_id = f.id
  where f.id = v_family_id;

  return v_result;
end;
$$;

revoke all on function public.get_my_book_messages() from public;
grant execute on function public.get_my_book_messages() to authenticated;
