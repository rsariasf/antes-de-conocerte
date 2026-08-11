# Antes de conocerte · V1 starter

Starter de la primera implementación del producto multi-familia.

## Incluye
- Página pública de Familia #001 (`/f/antes-de-conocerte`)
- Flujo visual de reserva y mensaje (`/f/antes-de-conocerte/regalar/cuna`)
- Mensaje sin regalo (`/f/antes-de-conocerte/regalar/mensaje`)
- Dashboard familiar demo (`/portal`)
- Admin interno mínimo (`/admin`)
- Esquema inicial Supabase + RLS (`supabase/schema.sql`)
- Clientes Supabase preparados para Browser/Server

## Ejecutar localmente

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

La UI utiliza datos demo de `data/demo.ts`. Esto permite aprobar primero el flujo visual sin necesitar credenciales.

## Conectar Supabase
1. Crear un proyecto Supabase.
2. Ejecutar `supabase/schema.sql` en SQL Editor.
3. Copiar `.env.example` a `.env.local`.
4. Completar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
5. Reemplazar progresivamente los imports de `data/demo.ts` por consultas server-side.

## Regla de seguridad V1
Las reservas y mensajes públicos **no** deben tener INSERT anónimo directo sobre las tablas. Se implementarán con una Server Action/RPC que:
- resuelva la familia por slug,
- valide producto y cantidad,
- compruebe stock disponible de manera atómica,
- inserte la reserva,
- inserte opcionalmente el mensaje,
- nunca devuelva datos de otros invitados.

## Próxima iteración recomendada
1. Auth real del portal.
2. Seed Familia #001 en Supabase.
3. Server Action transaccional para reservas.
4. CRUD de productos del portal.
5. Cápsula cerrada/supervisada.
6. Selector Tema + Paleta del Plan Esencial.
