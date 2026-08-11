# Antes de conocerte · V7 — Onboarding

## Instalación
1. Ejecutar `supabase/migrations/006_admin_family_onboarding.sql` una sola vez.
2. Copiar el contenido de esta actualización sobre el proyecto V6.
3. Reiniciar `npm run dev`.
4. Abrir `/admin/familias/nueva`.

## Prueba recomendada
Crear `Familia Demo #002` con un email de prueba al que tengas acceso.
La función crea automáticamente:
- familia y slug único
- baby_profile
- page_settings
- 7 categorías iniciales
- invitación owner

El responsable luego crea su acceso desde `/login` usando el mismo email y el mecanismo de invitaciones de V4 lo vincula a su familia.

## Nota
V7 usa al owner de la Familia #001 como administrador inicial. En producción (V10) se reemplazará por un rol de plataforma explícito.
