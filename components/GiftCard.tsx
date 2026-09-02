import Link from "next/link";
import type { PublicProduct } from "@/lib/types";

const priorityLabel = {
  essential: "Lo vamos a necesitar",
  useful: "Nos vendría muy bien",
  extra: "Un lindo extra",
};

export function GiftCard({ product, slug }: { product: PublicProduct; slug: string }) {
  const remaining = Math.max(0, product.quantityNeeded - product.quantityReserved);
  const complete = remaining <= 0;
  const hasRemoteImage = Boolean(product.imagePath && /^https?:\/\//i.test(product.imagePath));

  return (
    <article className={`adc-gift-card ${complete ? "is-complete" : ""}`}>
      <div className="adc-gift-media">
        {hasRemoteImage ? (
          <img src={product.imagePath!} alt={product.name} />
        ) : (
          <div className="adc-product-placeholder">
            <span className="adc-placeholder-icon">{product.categoryIcon ?? "♡"}</span>
          </div>
        )}

        {complete ? (
          <div className="adc-complete-badge">Ya elegido ♡</div>
        ) : null}
      </div>

      <div className="adc-gift-body">
        <div className="adc-category-kicker">{product.category}</div>

        <h3>{product.name}</h3>

        {product.description ? <p>{product.description}</p> : null}

        <div className="adc-meta-row">
          <span>
            {product.quantityNeeded}{" "}
            {product.quantityNeeded === 1 ? "unidad" : "unidades"}
          </span>

          <span className={`adc-priority priority-${product.priority}`}>
            {priorityLabel[product.priority]}
          </span>
        </div>

        {product.purchaseUrl ? (
          <a
            className="adc-reference-link"
            href={product.purchaseUrl}
            target="_blank"
            rel="noreferrer"
          >
            Ver una opción que nos gusta ↗
          </a>
        ) : null}

        {complete ? (
          <div className="adc-loved-state">
            Alguien ya eligió regalarte esto ♡
          </div>
        ) : (
          <>
            {product.quantityReserved > 0 ? (
              <div className="adc-remaining">
                Faltan {remaining} de {product.quantityNeeded}
              </div>
            ) : null}

            <Link
              className="adc-gift-button"
              href={`/f/${slug}/regalar/${product.id}`}
            >
              Quiero regalarte esto ♡
            </Link>
          </>
        )}
      </div>
    </article>
  );
}
