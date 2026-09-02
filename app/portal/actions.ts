"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ESSENTIAL_PALETTES, ESSENTIAL_THEMES } from "@/lib/design-system";

async function getMembership() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) redirect("/login");

  await supabase.rpc("claim_my_family_invites");

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id, role")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();

  if (!membership) redirect("/login?error=Tu%20usuario%20todavía%20no%20está%20vinculado%20a%20una%20familia.");
  return { supabase, membership };
}

function integer(value: FormDataEntryValue | null, fallback = 1) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function nullable(value: FormDataEntryValue | null) {
  const clean = String(value ?? "").trim();
  return clean || null;
}

export async function createProduct(formData: FormData) {
  const { supabase, membership } = await getMembership();

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;

  const { error } = await supabase.from("products").insert({
    family_id: membership.family_id,
    category_id: nullable(formData.get("category_id")),
    name,
    description: nullable(formData.get("description")),
    image_path: nullable(formData.get("image_path")),
    purchase_url: nullable(formData.get("purchase_url")),
    quantity_needed: Math.max(1, integer(formData.get("quantity_needed"))),
    priority: String(formData.get("priority") ?? "useful"),
    status: "active",
    position: Math.max(0, integer(formData.get("position"), 0)),
  });

  if (error) throw new Error(error.message);
  revalidatePath("/portal");
}

export async function updateProduct(formData: FormData) {
  const { supabase, membership } = await getMembership();
  const productId = String(formData.get("product_id") ?? "");
  if (!productId) return;

  const { error } = await supabase
    .from("products")
    .update({
      category_id: nullable(formData.get("category_id")),
      name: String(formData.get("name") ?? "").trim(),
      description: nullable(formData.get("description")),
      image_path: nullable(formData.get("image_path")),
      purchase_url: nullable(formData.get("purchase_url")),
      quantity_needed: Math.max(1, integer(formData.get("quantity_needed"))),
      priority: String(formData.get("priority") ?? "useful"),
      status: String(formData.get("status") ?? "active"),
      position: Math.max(0, integer(formData.get("position"), 0)),
    })
    .eq("id", productId)
    .eq("family_id", membership.family_id);

  if (error) throw new Error(error.message);
  revalidatePath("/portal");
}

export async function setMessageStatus(formData: FormData) {
  const { supabase, membership } = await getMembership();
  const messageId = String(formData.get("message_id") ?? "");
  const status = String(formData.get("status") ?? "stored");
  if (!messageId || !["stored", "approved", "excluded"].includes(status)) return;

  const { error } = await supabase
    .from("messages")
    .update({ status })
    .eq("id", messageId)
    .eq("family_id", membership.family_id);

  if (error) throw new Error(error.message);
  revalidatePath("/portal");
}

const ESSENTIAL_THEME_IDS = new Set<string>(
  ESSENTIAL_THEMES.map((theme) => theme.id)
);

const ESSENTIAL_PALETTE_IDS = new Set<string>(
  ESSENTIAL_PALETTES.map((palette) => palette.id)
);

export async function updatePageSettings(formData: FormData) {
  const { supabase, membership } = await getMembership();
  const theme = String(formData.get("theme") ?? "sweet_wait");
  const palette = String(formData.get("palette") ?? "sunset");
  const pageTitle = String(formData.get("page_title") ?? "").trim().slice(0, 70);
  const subtitle = String(formData.get("subtitle") ?? "").trim().slice(0, 120);
  const welcomeText = String(formData.get("welcome_text") ?? "").trim().slice(0, 900) || null;
  const closingText = String(formData.get("closing_text") ?? "").trim().slice(0, 600) || null;

  if (!pageTitle || !subtitle) throw new Error("El título y el subtítulo son obligatorios.");

  const { data: family, error: familyError } = await supabase
    .from("families")
    .select("plan, slug")
    .eq("id", membership.family_id)
    .single();
  if (familyError) throw new Error(familyError.message);

  // En Esencial sólo se admiten las combinaciones del Design System V1.
  // Personalizado puede conservar valores custom cargados por administración en futuras versiones.
  if (family.plan === "essential" && (!ESSENTIAL_THEME_IDS.has(theme) || !ESSENTIAL_PALETTE_IDS.has(palette))) {
    throw new Error("La combinación elegida no pertenece al Plan Esencial.");
  }

  const { error } = await supabase
    .from("page_settings")
    .update({
      theme,
      palette,
      page_title: pageTitle,
      subtitle,
      welcome_text: welcomeText,
      closing_text: closingText,
    })
    .eq("family_id", membership.family_id);

  if (error) throw new Error(error.message);
  revalidatePath("/portal");
  revalidatePath(`/f/${family.slug}`);
}
