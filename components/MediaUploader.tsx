"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props =
  | { kind: "product"; familyId: string; recordId: string; currentUrl?: string | null; label?: string }
  | { kind: "hero"; familyId: string; currentUrl?: string | null; label?: string; recordId?: never };

const BUCKET = "family-media";
const MAX_BYTES = 5 * 1024 * 1024;

function extFrom(file: File) {
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "");
  return ext && ext.length <= 5 ? ext : "jpg";
}

function oldObjectPath(url?: string | null) {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = url.indexOf(marker);
  return index >= 0 ? decodeURIComponent(url.slice(index + marker.length).split("?")[0]) : null;
}

export function MediaUploader(props: Props) {
  const supabase = createClient();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function upload(file: File) {
    setMessage(null);
    if (!file.type.startsWith("image/")) return setMessage("Elegí un archivo de imagen.");
    if (file.size > MAX_BYTES) return setMessage("La imagen debe pesar menos de 5 MB.");

    setBusy(true);
    try {
      const suffix = `${Date.now()}-${crypto.randomUUID()}.${extFrom(file)}`;
      const path = props.kind === "product"
        ? `${props.familyId}/products/${props.recordId}/${suffix}`
        : `${props.familyId}/hero/${suffix}`;

      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });
      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(path);
      const publicUrl = publicData.publicUrl;

      const query = props.kind === "product"
        ? supabase.from("products").update({ image_path: publicUrl }).eq("id", props.recordId).eq("family_id", props.familyId)
        : supabase.from("page_settings").update({ hero_image_path: publicUrl }).eq("family_id", props.familyId);

      const { error: updateError } = await query;
      if (updateError) {
        await supabase.storage.from(BUCKET).remove([path]);
        throw updateError;
      }

      const previousPath = oldObjectPath(props.currentUrl);
      if (previousPath && previousPath !== path) await supabase.storage.from(BUCKET).remove([previousPath]);

      setMessage("Imagen guardada ✓");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No pudimos guardar la imagen.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove() {
    if (!props.currentUrl) return;
    setBusy(true);
    setMessage(null);
    try {
      const query = props.kind === "product"
        ? supabase.from("products").update({ image_path: null }).eq("id", props.recordId).eq("family_id", props.familyId)
        : supabase.from("page_settings").update({ hero_image_path: null }).eq("family_id", props.familyId);
      const { error } = await query;
      if (error) throw error;
      const previousPath = oldObjectPath(props.currentUrl);
      if (previousPath) await supabase.storage.from(BUCKET).remove([previousPath]);
      setMessage("Imagen quitada.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No pudimos quitar la imagen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="media-uploader">
      <div className="media-uploader-preview">
        {props.currentUrl ? <img src={props.currentUrl} alt="Vista previa" /> : <span>♡</span>}
      </div>
      <div className="media-uploader-actions">
        <strong>{props.label ?? (props.kind === "hero" ? "Imagen de portada" : "Foto del producto")}</strong>
        <small>JPG, PNG o WebP · máximo 5 MB</small>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
        {props.currentUrl && <button type="button" className="media-remove" disabled={busy} onClick={remove}>Quitar imagen</button>}
        {message && <span className="media-message">{message}</span>}
      </div>
    </div>
  );
}
