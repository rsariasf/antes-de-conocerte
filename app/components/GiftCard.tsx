
export function GiftCard({
  product,
  slug,
}: {
  product: {
    id: string;
    name: string;
    description?: string | null;
    image_url?: string | null;
    purchase_url?: string | null;
    priority?: string | null;
    quantity_needed: number;
    quantity_reserved?: number;
    category_name?: string | null;
  };
  slug: string;
}) {
  const reserved = product.quantity_reserved ?? 0;
  const remaining = Math.max(0, product.quantity_needed - reserved);
  const completed = remaining === 0;

  const priorityLabel =
    product.priority === "essential"
      ? "Lo vamos a necesitar"
      : product.priority === "useful"
      ? "Nos vendría muy bien"
      : "Un lindo extra";

  return (
    <article className={`adc-gift-card ${completed ? "is-complete" : ""}`}>
      <div className="adc-gift-media">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} />
        ) : (
          <div className="adc-product-placeholder">♡</div>
        )}
        {completed ? <div className="adc-complete-badge">Ya elegido ♡</div> : null}
      </div>

      <div className="adc-gift-body">
        {product.category_name ? (
          <div className="adc-category-kicker">{product.category_name}</div>
        ) : null}

        <h3>{product.name}</h3>
        {product.description ? <p>{product.description}</p> : null}

        <div className="adc-meta-row">
          <span>{product.quantity_needed} {product.quantity_needed === 1 ? "unidad" : "unidades"}</span>
          <span className={`adc-priority priority-${product.priority || "useful"}`}>
            {priorityLabel}
          </span>
        </div>

        {product.purchase_url ? (
          <a className="adc-reference-link" href={product.purchase_url} target="_blank" rel="noreferrer">
            Ver una opción que nos gusta ↗
          </a>
        ) : null}

        {completed ? (
          <div className="adc-loved-state">Alguien ya eligió regalarte esto ♡</div>
        ) : (
          <>
            {reserved > 0 ? (
              <div className="adc-remaining">Ya eligieron {reserved} · Aún faltan {remaining}</div>
            ) : null}
            <a className="adc-gift-button" href={`/f/${slug}/regalar/${product.id}`}>
              Quiero regalarte esto ♡
            </a>
          </>
        )}
      </div>
    </article>
  );
}
