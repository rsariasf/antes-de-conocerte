# Antes de conocerte · V4 Portal Familiar

Esta actualización agrega:

- Login con Supabase Auth (email + contraseña).
- Sesión SSR compatible con Next.js mediante `proxy.ts`.
- Invitaciones por email para vincular usuarios con una familia.
- Dashboard real de la familia autenticada.
- Alta y edición de productos.
- Vista privada de reservas.
- Cápsula cerrada o supervisada.
- Aprobación/exclusión de mensajes para el futuro libro.
- Soporte inicial de URL de imagen de producto.

## Orden de instalación

1. Ejecutar `supabase/migrations/004_portal_auth_and_invites.sql` en Supabase SQL Editor.
2. Ejecutar `supabase/setup/004_family001_owner_template.sql`, reemplazando `TU_EMAIL_AQUI` por el email real que usarás en el portal.
3. Copiar el contenido de esta actualización sobre el proyecto actual y reemplazar archivos cuando Windows lo solicite.
4. Reiniciar `npm run dev`.
5. Ir a `http://localhost:3000/login`.
6. En “Es mi primera vez”, crear la cuenta usando **el mismo email que fue invitado**.
7. Si Supabase requiere confirmación de email, confirmar desde el correo y luego iniciar sesión.

## Seguridad

El email no concede acceso por sí solo: el usuario debe autenticarse y `claim_my_family_invites()` solo crea membresías para invitaciones que coinciden con el email del JWT autenticado. El acceso a productos, reservas y mensajes sigue sujeto a RLS por `family_id`.

No agregues `service_role` o secret keys al `.env.local` del navegador. La app usa únicamente las variables públicas que ya configuraste.
