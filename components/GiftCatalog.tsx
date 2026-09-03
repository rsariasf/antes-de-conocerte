"use client";

import { useMemo, useState } from "react";
import { GiftCard } from "@/components/GiftCard";
import type { PublicProduct } from "@/lib/types";

type Category = {
  id: string;
  name: string;
  icon?: string | null;
};

function normalize(value?: string | null) {
  return (value ?? "")
    .trim()
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function GiftCatalog({
  categories,
  products,
  slug,
}: {
  categories: Category[];
  products: PublicProduct[];
  slug: string;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("__all__");

  const visibleProducts = useMemo(() => {
    if (activeCategory === "__all__") return products;

    return products.filter(
      (product) => normalize(product.category) === normalize(activeCategory)
    );
  }, [activeCategory, products]);

  return (
    <>
      <div
        className="category-pills"
        role="tablist"
        aria-label="Filtrar regalos por categoría"
      >
        <button
          type="button"
          className={`category-pill-button ${
            activeCategory === "__all__" ? "is-active" : ""
          }`}
          onClick={() => setActiveCategory("__all__")}
          aria-pressed={activeCategory === "__all__"}
        >
          Todos
        </button>

        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`category-pill-button ${
              activeCategory === category.name ? "is-active" : ""
            }`}
            onClick={() => setActiveCategory(category.name)}
            aria-pressed={activeCategory === category.name}
          >
            {category.icon ? `${category.icon} ` : ""}
            {category.name}
          </button>
        ))}
      </div>

      <div id="regalos" className="adc-gifts-grid" aria-live="polite">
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
