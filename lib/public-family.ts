import { createClient } from "@/lib/supabase/server";
import type { PublicFamilyPage } from "@/lib/types";

type RpcCategory = {
  id: string;
  name: string;
  icon: string | null;
  position: number;
};

type RpcProduct = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  category_icon: string | null;
  quantity_needed: number;
  quantity_reserved: number;
  priority: "essential" | "useful" | "extra";
  image_path: string | null;
  purchase_url: string | null;
};

type RpcPayload = {
  family: {
    id: string;
    name: string;
    slug: string;
    plan: "essential" | "personalized";
  };
  settings: {
    theme: string;
    palette: string;
    page_title: string;
    subtitle: string;
    welcome_text: string | null;
    closing_text: string | null;
    capsule_mode: "closed" | "supervised";
    hero_image_path: string | null;
  };
  categories: RpcCategory[];
  products: RpcProduct[];
};

export async function getPublicFamilyPage(slug: string): Promise<PublicFamilyPage | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_family_page", { p_slug: slug });

  if (error) {
    console.error("No se pudo cargar la página pública desde Supabase:", error.message);
    return null;
  }

  if (!data || typeof data !== "object") return null;

  const payload = data as unknown as RpcPayload;
  if (!payload.family || !payload.settings) return null;

  return {
    family: payload.family,
    settings: {
      theme: payload.settings.theme,
      palette: payload.settings.palette,
      pageTitle: payload.settings.page_title,
      subtitle: payload.settings.subtitle,
      welcomeText: payload.settings.welcome_text,
      closingText: payload.settings.closing_text,
      capsuleMode: payload.settings.capsule_mode,
      heroImagePath: payload.settings.hero_image_path ?? null,
    },
    categories: (payload.categories ?? []).map((category) => ({
      id: category.id,
      name: category.name,
      icon: category.icon,
      position: category.position,
    })),
    products: (payload.products ?? []).map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description ?? "",
      category: product.category ?? "Otros",
      categoryIcon: product.category_icon,
      quantityNeeded: Number(product.quantity_needed ?? 1),
      quantityReserved: Number(product.quantity_reserved ?? 0),
      priority: product.priority,
      imagePath: product.image_path,
      purchaseUrl: product.purchase_url,
    })),
  };
}
