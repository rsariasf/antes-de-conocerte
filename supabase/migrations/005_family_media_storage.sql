-- V6: imágenes reales de productos y portada con Supabase Storage.

alter table public.page_settings
  add column if not exists hero_image_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'family-media',
  'family-media',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Cualquier visitante puede leer las imágenes: están destinadas a la página pública.
drop policy if exists "public reads family media" on storage.objects;
create policy "public reads family media"
on storage.objects for select
to public
using (bucket_id = 'family-media');

-- Sólo miembros autenticados de una familia pueden crear/modificar/borrar objetos
-- cuyo primer segmento de ruta coincide con el family_id al que pertenecen.
drop policy if exists "members upload own family media" on storage.objects;
create policy "members upload own family media"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'family-media'
  and split_part(name, '/', 1) in (
    select fm.family_id::text
    from public.family_members fm
    where fm.user_id = auth.uid()
  )
);

drop policy if exists "members update own family media" on storage.objects;
create policy "members update own family media"
on storage.objects for update
to authenticated
using (
  bucket_id = 'family-media'
  and split_part(name, '/', 1) in (
    select fm.family_id::text
    from public.family_members fm
    where fm.user_id = auth.uid()
  )
)
with check (
  bucket_id = 'family-media'
  and split_part(name, '/', 1) in (
    select fm.family_id::text
    from public.family_members fm
    where fm.user_id = auth.uid()
  )
);

drop policy if exists "members delete own family media" on storage.objects;
create policy "members delete own family media"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'family-media'
  and split_part(name, '/', 1) in (
    select fm.family_id::text
    from public.family_members fm
    where fm.user_id = auth.uid()
  )
);

-- Actualiza la lectura pública para incluir la portada, sin exponer datos privados.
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
      'capsule_mode', ps.capsule_mode,
      'hero_image_path', ps.hero_image_path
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
