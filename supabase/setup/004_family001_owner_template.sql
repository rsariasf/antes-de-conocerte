-- EJECUTAR UNA SOLA VEZ DESPUÉS DE 004_portal_auth_and_invites.sql
-- Reemplazá TU_EMAIL_AQUI por el mismo email que vas a usar para entrar al portal.

insert into public.family_invites (family_id, email, role)
select id, lower('TU_EMAIL_AQUI'), 'owner'::public.member_role
from public.families
where slug = 'antes-de-conocerte'
on conflict do nothing;
