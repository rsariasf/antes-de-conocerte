import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicFamilyPage } from "@/lib/public-family";
import { paletteStyle, themeById } from "@/lib/design-system";
import { PublicHero } from "@/components/PublicHero";
import { GiftCatalog } from "@/components/GiftCatalog";

export const dynamic = "force-dynamic";

export default async function FamilyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPublicFamilyPage(slug);
  if (!page) notFound();

  const { family, settings, categories, products } = page;
  const theme = themeById(settings.theme);

  return (
    <main
      className={`public-page family-themed theme-${theme.id} palette-${settings.palette}`}
      style={paletteStyle(settings.palette)}
    >
      <PublicHero
        theme={theme.id}
        palette={settings.palette}
        title={settings.pageTitle ?? "Antes de conocerte"}
        subtitle={settings.subtitle ?? ""}
        welcome={settings.welcomeText ?? ""}
        coverUrl={settings.heroImagePath}
      />

      <section className="importance">
        <span className="section-heart">♡</span>
        <h2>Lo más importante</h2>
        <p>No hace falta regalar nada para ser parte de este momento tan especial.</p>
        <p>
          <strong>
            Tu cariño, tus palabras y tu compañía son el regalo más valioso que
            nuestro bebé puede recibir.
          </strong>
        </p>
      </section>

      <section className="message-cta message-cta-before-catalog">
        <span className="mail-icon">💌</span>
        <h2>Para cuando puedas leerlo</h2>
        <p>
          Tu mensaje será guardado con mucho cariño hasta que algún día pueda
          descubrirlo por sí mismo.
        </p>
        <Link
          className="button primary"
          href={`/f/${family.slug}/regalar/mensaje`}
        >
          Dejar un mensaje ♡
        </Link>
        <small>No hace falta elegir un regalo</small>
      </section>

      <section className="catalog" id="lista">
        <p className="eyebrow">Pequeñas cosas</p>
        <h2>que estamos preparando para tu llegada</h2>

        <GiftCatalog
          categories={categories}
          products={products}
          slug={family.slug}
        />
      </section>

      <footer className="family-footer">
        <h2>Gracias por ser parte</h2>
        <p>
          {settings.closingText ??
            "Gracias por estar, por esperar y por regalar amor desde ahora."}
        </p>
        <p>
          Con todo nuestro cariño,
          <br />
          los papás ♡
        </p>
      </footer>
    </main>
  );
}
