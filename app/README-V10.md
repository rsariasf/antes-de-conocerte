# V10 — Preparación para producción

## Objetivo
Cerrar el MVP para que pueda desplegarse y probarse con familias reales.

## 1. Base de datos
Ejecutar una sola vez:
`supabase/migrations/009_platform_admin_production.sql`

Esto:
- crea `platform_admins`;
- elimina la dependencia conceptual de “Familia #001 = admin”;
- mantiene un bootstrap controlado para convertir al owner actual en el primer admin;
- actualiza `admin_list_families()` y `admin_create_family()` para exigir rol de plataforma.

## 2. Convertir tu usuario en platform admin
Después de ejecutar la migración:
- asegurate de estar logueada como owner de Familia #001;
- desde una página temporal podés usar `BootstrapAdminButton`, o ejecutar desde el navegador/app:
  `supabase.rpc("bootstrap_first_platform_admin")`.

Una vez que exista el primer registro en `platform_admins`, el bootstrap ya no permite convertir arbitrariamente otros usuarios.

## 3. Auth
Copiar:
- `app/auth/callback/route.ts`
- `app/recuperar-clave/page.tsx`
- `app/actualizar-clave/page.tsx`

Agregar en la pantalla de login un link:
`/recuperar-clave`

En Supabase Authentication > URL Configuration agregar:
- local: `http://localhost:3000/**`
- producción: `https://TU-DOMINIO/**`

## 4. CSS
Pegar `v10-auth.css` al final de `app/globals.css`.

## 5. Antes del lanzamiento
Obligatorio:
- volver a activar confirmación de email;
- configurar SMTP propio;
- no usar Service Role Key en el navegador;
- revisar todas las RLS;
- configurar dominio y HTTPS;
- configurar URLs de Auth de producción;
- probar alta Familia #002 con una cuenta real;
- probar reset de contraseña;
- probar reserva simultánea;
- probar mensajes cerrados/supervisados;
- probar exportación del libro;
- revisar textos legales de privacidad y términos.

## 6. Despliegue recomendado
Vercel:
- conectar repositorio Git;
- configurar `NEXT_PUBLIC_SUPABASE_URL`;
- configurar `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`;
- desplegar;
- agregar dominio;
- actualizar Redirect URLs en Supabase.

No subir `.env.local` al repositorio.
