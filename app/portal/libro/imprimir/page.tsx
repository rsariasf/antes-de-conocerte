import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PrintBookButton } from "@/components/PrintBookButton";

export const dynamic = "force-dynamic";

function formatDate(value?: string | null) {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("es-AR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

export default async function LibroImprimirPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_my_book_messages");

  if (error || !data) {
    return <main>No pudimos preparar el libro.</main>;
  }

  const messages = Array.isArray(data.messages) ? data.messages : [];
  const babyName = data.baby?.name || "";
  const bookTitle = babyName ? `Antes de conocerte, ${babyName}` : "Antes de conocerte";

  return (
    <>
      <div className="book-toolbar no-print">
        <Link href="/portal/libro">← Volver</Link>
        <PrintBookButton />
      </div>

      <main className={`print-book palette-${data.settings?.palette || "sunset"}`}>
        <section className="book-cover print-page">
          <div className="book-cover-mark">♡</div>
          <p className="book-cover-eyebrow">PARA CUANDO PUEDAS LEERLO</p>
          <h1>{bookTitle}</h1>
          <h2>Las personas que ya te querían.</h2>
          <p className="book-cover-copy">
            Estas palabras fueron escritas mientras todos esperábamos tu llegada.
            Las guardamos para que algún día puedas descubrir cuánto amor ya había
            alrededor tuyo antes de conocerte.
          </p>
          <div className="book-cover-stars">✦　♡　✦</div>
        </section>

        <section className="book-intro print-page">
          <p className="book-small-heading">UNA CÁPSULA DE CARIÑO</p>
          <h2>Hay regalos que no caben en una caja.</h2>
          <p>
            Cada una de estas palabras llegó durante tu espera. Algunas acompañaron
            un regalo, otras llegaron simplemente porque alguien quiso dejarte algo
            para el futuro.
          </p>
          <p>
            Conservamos estos mensajes porque lo más valioso nunca fueron las cosas,
            sino el cariño de las personas que eligieron formar parte de tu historia.
          </p>
          <div className="book-ornament">♡</div>
        </section>

        {messages.map((item: any, index: number) => (
          <section className="book-letter print-page" key={item.id}>
            <div className="book-letter-top">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <span>♡</span>
            </div>

            <p className="book-small-heading">UN MENSAJE PARA VOS</p>
            <h2>{item.authorName || "Con mucho cariño"}</h2>

            {item.relationship ? (
              <p className="book-letter-relationship">{item.relationship}</p>
            ) : null}

            <blockquote>{item.message}</blockquote>

            <footer>
              <span>{formatDate(item.createdAt)}</span>
              <span>Antes de conocerte</span>
            </footer>
          </section>
        ))}

        <section className="book-ending print-page">
          <div className="book-ending-heart">♡</div>
          <h2>Y esto recién empieza.</h2>
          <p>
            Algún día vas a leer estas páginas con tu propia voz.
            Para nosotros siempre van a guardar el recuerdo de cuánto te esperábamos.
          </p>
          <p className="book-ending-signature">Con todo nuestro amor.</p>
        </section>
      </main>
    </>
  );
}
