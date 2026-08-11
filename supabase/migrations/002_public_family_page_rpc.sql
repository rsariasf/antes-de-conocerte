-- Lectura pública segura para la página compartida de cada familia.
-- La función sólo devuelve información de presentación y cantidades agregadas.
-- Nunca expone nombres, contactos ni mensajes de invitados.

create or replace function public.get_public_family_page(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'family', jsonb_build_object(
      'id', f.id,
      'name', f.name,
      'slug', f.slug,
      'plan', f.plan
    ),
    'settings', jsonb_build_object(
      'theme', ps.theme,
      'palette', ps.palette,
      'page_title', ps.page_title,
      'subtitle', ps.subtitle,
      'welcome_text', ps.welcome_text,
      'closing_text', ps.closing_text,
      'capsule_mode', ps.capsule_mode
    ),
    'categories', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', c.id,
          'name', c.name,
          'icon', c.icon,
          'position', c.position
        ) order by c.position, c.name
      )
      from public.categories c
      where c.family_id = f.id
    ), '[]'::jsonb),
    'products', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', p.id,
          'name', p.name,
          'description', p.description,
          'category', c.name,
          'category_icon', c.icon,
          'quantity_needed', p.quantity_needed,
          'quantity_reserved', least(
            p.quantity_needed,
            coalesce((
              select sum(r.quantity)::int
              from public.reservations r
              where r.product_id = p.id
                and r.family_id = f.id
                and r.status = 'active'
            ), 0)
          ),
          'priority', p.priority,
          'image_path', p.image_path,
          'purchase_url', p.purchase_url,
          'position', p.position
        ) order by p.position, p.created_at
      )
      from public.products p
      left join public.categories c on c.id = p.category_id
      where p.family_id = f.id
        and p.status = 'active'
    ), '[]'::jsonb)
  )
  from public.families f
  join public.page_settings ps on ps.family_id = f.id
  where f.slug = p_slug
    and f.status = 'active'
    and ps.access_mode = 'link'
  limit 1;
$$;

revoke all on function public.get_public_family_page(text) from public;
grant execute on function public.get_public_family_page(text) to anon, authenticated;
