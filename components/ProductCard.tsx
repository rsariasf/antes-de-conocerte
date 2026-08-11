import Link from "next/link";
import type { PublicProduct } from "@/lib/types";

const priorityLabel = {
  essential: "Lo vamos a necesitar",
  useful: "Nos vendría muy bien",
  extra: "Un lindo extra",
};

export function ProductCard({ product, slug }: { product: PublicProduct; slug: string }) {
  const remaining = Math.max(0, product.quantityNeeded - product.quantityReserved);
  const complete = remaining <= 0;
  const hasRemoteImage = Boolean(product.imagePath && /^https?:\/\//i.test(product.imagePath));

  return (
    <article className="product-card">
      <div className={`product-image${hasRemoteImage ? " has-photo" : ""}`}>
        {hasRemoteImage ? <img src={product.imagePath!} alt={product.name} /> : (product.categoryIcon ?? "🎁")}
      </div>
      <div className="product-content">
        <span className="category-label">{product.category}</span>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="product-meta">
          <span>{product.quantityNeeded} {product.quantityNeeded === 1 ? "unidad" : "unidades"}</span>
          <span className={`priority ${product.priority}`}>● {priorityLabel[product.priority]}</span>
        </div>
        {product.purchaseUrl && (
          <a className="purchase-link" href={product.purchaseUrl} target="_blank" rel="noreferrer">
            Ver una opción que nos gusta ↗
          </a>
        )}
        {complete ? (
          <div className="reserved-state">Alguien ya eligió regalarte esto ♡</div>
        ) : (
          <div className="reserve-row">
            {product.quantityReserved > 0 && <span className="remaining">Faltan {remaining} de {product.quantityNeeded}</span>}
            <Link className="button primary small" href={`/f/${slug}/regalar/${product.id}`}>Quiero regalarte esto ♡</Link>
          </div>
        )}
      </div>
    </article>
  );
}
