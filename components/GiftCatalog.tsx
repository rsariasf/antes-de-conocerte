"use client";

import { useMemo, useState } from "react";
import { GiftCard } from "@/components/GiftCard";
import type { PublicProduct } from "@/lib/types";

type Category = {
  id: string;
  name: string;
  icon?: string | null;
};

export function GiftCatalog({
  categories,
  products,
  slug,
}: {
  categories: Category[];
  products: PublicProduct[];
  slug: string;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("Todos");

  const visibleProducts = useMemo(() => {
    if (activeCategory === "Todos") return products;
    return products.filter((product) => product.category === activeCategory);
  }, [activeCategory, products]);

  return (
    <>
      <div className="category-pills" role="tablist" aria-label="Filtrar regalos por categoría">
        <button
          type="button"
          className={`category-pill-button ${activeCategory === "Todos" ? "is-active" : ""}`}
          onClick={() => setActiveCategory("Todos")}
          aria-pressed={activeCategory === "Todos"}
        >
          Todos
        </button>

        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`category-pill-button ${activeCategory === category.name ? "is-active" : ""}`}
            onClick={() => setActiveCategory(category.name)}
            aria-pressed={activeCategory === category.name}
          >
            {category.icon ? `${category.icon} ` : ""}
            {category.name}
          </button>
        ))}
      </div>

      <div id="regalos" className="adc-gifts-grid">
        {visibleProducts.length > 0 ? (
          visibleProducts.map((product) => (
            <GiftCard key={product.id} product={product} slug={slug} />
          ))
        ) : (
          <div className="empty-state">
            Todavía no hay regalos publicados en esta categoría.
          </div>
        )}
      </div>
    </>
  );
}
