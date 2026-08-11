# Antes de conocerte · V2 Supabase

Esta versión conecta la página pública de Familia #001 con Supabase.

## Qué cambia
- `/f/[slug]` ya no usa los productos de `data/demo.ts`.
- Título, textos, tema, paleta, categorías y productos se consultan desde Supabase.
- El formulario de regalo también resuelve el producto real por UUID.
- La lectura pública usa `get_public_family_page(slug)`, un RPC `security definer` que sólo devuelve información pública y cantidades reservadas agregadas.
- Nombres, contactos, reservas individuales y mensajes nunca se exponen públicamente.

## Antes de ejecutar
1. Mantener tu `.env.local` actual. No viene incluido en este paquete.
2. En Supabase SQL Editor ejecutar `supabase/migrations/002_public_family_page_rpc.sql` una sola vez.
3. Reiniciar Next.js con `npm run dev`.
4. Abrir `http://localhost:3000/f/antes-de-conocerte`.

## Prueba de conexión
En Supabase cambia temporalmente `page_settings.subtitle` de Familia #001 y refresca la página. El cambio debe verse inmediatamente porque la ruta está marcada como dinámica.

## Seguridad
Las tablas continúan protegidas por RLS. No se añadieron políticas públicas de SELECT sobre reservas ni mensajes. El RPC público retorna sólo:
- identidad básica de la familia,
- configuración visual pública,
- categorías,
- productos activos,
- cantidad total reservada por producto.

## Próxima etapa
Crear una acción/RPC transaccional para `Confirmar mi regalo` y `Guardar mi mensaje`, con validación de stock y sin INSERT anónimo directo a tablas.
