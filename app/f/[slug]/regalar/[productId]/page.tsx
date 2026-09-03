import Link from "next/link";
import { notFound } from "next/navigation";
import { ReservationForm } from "@/components/ReservationForm";
import { getPublicFamilyPage } from "@/lib/public-family";
import { paletteStyle, themeById } from "@/lib/design-system";

export const dynamic = "force-dynamic";

export default async function GiftPage({
  params,
}: {
  params: Promise<{ slug: string; productId: string }>;
}) {
  const { slug, productId } = await params;
  const page = await getPublicFamilyPage(slug);
  if (!page) notFound();

  const messageOnly = productId === "mensaje";
  const product = page.products.find((item) => item.id === productId);
  if (!messageOnly && !product) notFound();

  const available = product
    ? Math.max(product.quantityNeeded - product.quantityReserved, 0)
    : 0;

  const theme = themeById(page.settings.theme);
  const productImage = product?.imagePath?.trim() || null;

  return (
    <main
      className={`form-page family-themed reservation-themed theme-${theme.id} palette-${page.settings.palette}`}
      style={paletteStyle(page.settings.palette)}
    >
      <div className="form-shell">
        <Link className="back-link" href={`/f/${slug}`}>
          ← Volver
        </Link>

        {!messageOnly && product && (
          <div className="selected-product">
            <div className={`product-image compact${productImage ? " has-photo" : ""}`}>
              {productImage ? (
                <img src={productImage} alt={product.name} />
              ) : (
                product.categoryIcon ?? "🎁"
              )}
            </div>

            <div>
              <span className="eyebrow">Elegiste</span>
              <h2>{product.name}</h2>
              {product.description ? <p>{product.description}</p> : null}
              <small>
                {available > 0
                  ? `${available} disponible${available === 1 ? "" : "s"}`
                  : "Ya no quedan unidades disponibles"}
              </small>
            </div>
          </div>
        )}

        <h1>{messageOnly ? "Dejanos unas palabras" : "Quiero regalarte esto"}</h1>

        {!messageOnly ? (
          <div className="reservation-important-note">
            <strong>IMPORTANTE:</strong> esto no es un marketplace ni un portal
            para realizar una compra online. Al reservar un producto,
            sencillamente nos estás informando el tipo de regalo que vamos a
            recibir. No hay ningún compromiso con ninguna tienda, plataforma o
            marca en específico para comprar tu regalo.
          </div>
        ) : null}

        <ReservationForm
          slug={slug}
          messageOnly={messageOnly}
          product={
            product
              ? {
                  id: product.id,
                  name: product.name,
                  quantityNeeded: product.quantityNeeded,
                  quantityReserved: product.quantityReserved,
                }
              : undefined
          }
        />

        <div className="thank-you-card">
          <strong>Gracias por ser parte de este momento tan especial</strong>
          <p>
            Lo más importante para esta familia es el cariño con el que acompañás
            la llegada del bebé. ♡
          </p>
        </div>
      </div>
    </main>
  );
}
