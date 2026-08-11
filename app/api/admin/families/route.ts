import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const THEMES = new Set(["sweet_wait","little_forest","among_clouds","dream_garden","little_adventure","first_stars"]);
const PALETTES = new Set(["sunset","cotton_forest","april_sky","petals","honey_cinnamon","lavender"]);

export async function POST(request: Request) {
  const form = await request.formData();
  const name = String(form.get("name") || "").trim();
  const owner_email = String(form.get("owner_email") || "").trim().toLowerCase();
  const plan = String(form.get("plan") || "essential");
  const theme = String(form.get("theme") || "sweet_wait");
  const palette = String(form.get("palette") || "sunset");

  if (!name || !owner_email || !["essential","personalized"].includes(plan) || !THEMES.has(theme) || !PALETTES.has(palette)) {
    return NextResponse.redirect(new URL("/admin/familias/nueva?error=datos", request.url), 303);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_create_family", {
    p_name: name, p_owner_email: owner_email, p_plan: plan, p_theme: theme, p_palette: palette
  });

  if (error || !data?.[0]) {
    return NextResponse.redirect(new URL("/admin/familias/nueva?error=crear", request.url), 303);
  }

  return NextResponse.redirect(new URL(`/admin/familias?created=${encodeURIComponent(data[0].family_slug)}`, request.url), 303);
}
