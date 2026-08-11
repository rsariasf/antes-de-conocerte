# Antes de conocerte · V6 — Imágenes y Supabase Storage

Esta actualización agrega carga real de imágenes desde el Portal Familiar.

## Qué incorpora
- Bucket público `family-media` en Supabase Storage.
- Políticas que permiten subir/borrar imágenes sólo a miembros de su propia familia.
- Límite de 5 MB y formatos JPG, PNG y WebP.
- Imagen de portada opcional por familia.
- Foto real por producto.
- Reemplazo y eliminación de imágenes desde el portal.
- La página pública utiliza las imágenes sin exponer reservas, contactos ni mensajes.
- Si no hay portada, se conserva la ilustración del tema.
- Si no hay foto de producto, se conserva el placeholder de la categoría.

## Instalación
1. Ejecutar `supabase/migrations/005_family_media_storage.sql` en Supabase SQL Editor.
2. Copiar el resto de archivos de esta actualización encima del proyecto actual y reemplazar los existentes.
3. No reemplazar `.env.local`.
4. Reiniciar `npm run dev`.
5. Entrar a `/portal` y probar primero una imagen de portada.

## Flujo de producto
Para un producto nuevo, primero se crea el producto. Una vez guardado, se abre su tarjeta y se sube la imagen. Esto evita archivos huérfanos antes de que exista el registro.

## Nota de privacidad
El bucket es público porque las imágenes forman parte deliberadamente de la página pública compartida. Los datos privados permanecen en PostgreSQL y siguen protegidos por RLS.
