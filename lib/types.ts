export type ProductPriority = "essential" | "useful" | "extra";

export type PublicProduct = {
  id: string;
  name: string;
  description: string;
  category: string;
  categoryIcon: string | null;
  quantityNeeded: number;
  quantityReserved: number;
  priority: ProductPriority;
  imagePath: string | null;
  purchaseUrl: string | null;
};

export type PublicCategory = {
  id: string;
  name: string;
  icon: string | null;
  position: number;
};

export type PublicFamilyPage = {
  family: {
    id: string;
    name: string;
    slug: string;
    plan: "essential" | "personalized";
  };
  settings: {
    theme: string;
    palette: string;
    pageTitle: string;
    subtitle: string;
    welcomeText: string | null;
    closingText: string | null;
    capsuleMode: "closed" | "supervised";
    heroImagePath: string | null;
  };
  categories: PublicCategory[];
  products: PublicProduct[];
};
