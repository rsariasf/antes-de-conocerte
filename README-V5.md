# Antes de conocerte · V5 — Configurador comercial

Esta actualización se copia sobre la V4 ya funcionando.

## Qué agrega
- Sección **Mi página** dentro del Portal Familiar.
- 6 temas del Plan Esencial.
- 6 paletas del Plan Esencial.
- Vista previa en vivo antes de guardar.
- Edición de título, subtítulo, bienvenida y cierre.
- Guardado real en `page_settings`.
- La página pública aplica automáticamente la paleta elegida y cambia su motivo visual según el tema.
- Validación en servidor: una familia `essential` no puede enviar IDs de temas/paletas fuera del catálogo manipulando el formulario.
- Bloque comercial que diferencia el Plan Personalizado.

## SQL
No hace falta ejecutar una migración nueva para esta V5: `page_settings` y sus políticas RLS ya existen desde la V1.

> Importante: la corrección de `claim_my_family_invites()` que se hizo durante la V4 debe conservarse en Supabase. Esta V5 no la modifica.

## Instalación
1. Detener `npm run dev` con `Ctrl + C`.
2. Copiar el contenido de esta carpeta sobre el proyecto actual y aceptar reemplazar archivos.
3. Confirmar que `.env.local` sigue en la raíz del proyecto. Esta actualización no incluye ese archivo.
4. Ejecutar `npm run dev`.
5. Entrar a `http://localhost:3000/portal`.
6. Abrir **Mi página** y probar un tema + paleta.
7. Guardar y abrir la página pública para comprobar el cambio.

## Archivos modificados/agregados
- `lib/design-system.ts`
- `components/PageCustomizer.tsx`
- `app/portal/actions.ts`
- `app/portal/page.tsx`
- `app/f/[slug]/page.tsx`
- `app/v5-customizer.css`
- `app/globals.css`
