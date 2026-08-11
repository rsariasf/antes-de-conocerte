import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LibroPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_my_book_messages");

  if (error || !data) {
    return (
      <main className="portal-shell">
        <h1>Libro</h1>
        <p>No pudimos preparar la vista previa del libro.</p>
        <Link href="/portal">Volver al portal</Link>
      </main>
    );
  }

  const messages = Array.isArray(data.messages) ? data.messages : [];
  const babyName = data.baby?.name || "tu bebé";

  return (
    <main className="book-admin-page">
      <div className="book-admin-head">
        <div>
          <p className="eyebrow">Cápsula para el futuro</p>
          <h1>El libro de {babyName}</h1>
          <p>
            Esta vista usa únicamente los mensajes que fueron marcados como
            <strong> aprobados</strong> en la Cápsula.
          </p>
        </div>
        <Link className="button primary" href="/portal/libro/imprimir">
          Ver versión imprimible ↗
        </Link>
      </div>

      <section className="book-summary-card">
        <span className="book-summary-number">{messages.length}</span>
        <div>
          <strong>mensajes aprobados</strong>
          <p>Son los que formarán parte de esta edición del libro.</p>
        </div>
      </section>

      {messages.length === 0 ? (
        <div className="empty-state">
          Todavía no hay mensajes aprobados para incluir en el libro.
        </div>
      ) : (
        <div className="book-message-list">
          {messages.map((item: any, index: number) => (
            <article className="book-message-preview" key={item.id}>
              <span className="book-message-number">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h2>{item.authorName || "Con mucho cariño"}</h2>
                {item.relationship ? <p className="book-relationship">{item.relationship}</p> : null}
                <blockquote>{item.message}</blockquote>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="book-actions">
        <Link href="/portal">← Volver al portal</Link>
        <Link href="/portal/libro/imprimir" className="button primary">
          Preparar para imprimir / PDF
        </Link>
      </div>
    </main>
  );
}
