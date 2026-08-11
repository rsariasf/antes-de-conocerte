import Link from "next/link";
import { notFound } from "next/navigation";
import { ReservationForm } from "@/components/ReservationForm";
import { getPublicFamilyPage } from "@/lib/public-family";

export const dynamic = "force-dynamic";

export default async function GiftPage({ params }: { params: Promise<{ slug: string; productId: string }> }) {
  const { slug, productId } = await params;
  const page = await getPublicFamilyPage(slug);
  if (!page) notFound();

  const messageOnly = productId === "mensaje";
  const product = page.products.find((item) => item.id === productId);
  if (!messageOnly && !product) notFound();

  const available = product ? Math.max(product.quantityNeeded - product.quantityReserved, 0) : 0;

  return (
    <main className="form-page">
      <div className="form-shell">
        <Link className="back-link" href={`/f/${slug}`}>← Volver</Link>

        {!messageOnly && product && (
          <div className="selected-product">
            <div className="product-image compact">{product.categoryIcon ?? "🎁"}</div>
            <div>
              <span className="eyebrow">Elegiste</span>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <small>{available > 0 ? `${available} disponible${available === 1 ? "" : "s"}` : "Ya no quedan unidades disponibles"}</small>
            </div>
          </div>
        )}

        <h1>{messageOnly ? "Dejanos unas palabras" : "Quiero regalarte esto"}</h1>
        <ReservationForm
          slug={slug}
          messageOnly={messageOnly}
          product={product ? {
            id: product.id,
            name: product.name,
            quantityNeeded: product.quantityNeeded,
            quantityReserved: product.quantityReserved,
          } : undefined}
        />

        <div className="thank-you-card">
          <strong>Gracias por ser parte de este momento tan especial</strong>
          <p>Lo más importante para esta familia es el cariño con el que acompañás la llegada del bebé. ♡</p>
        </div>
      </div>
    </main>
  );
}
