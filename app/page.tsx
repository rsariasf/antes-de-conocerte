import Link from "next/link";

export default function Home() {
  return (
    <main className="center-screen">
      <section className="welcome-card">
        <span className="eyebrow">V1 · Familia #001</span>
        <h1>Antes de conocerte</h1>
        <p>Starter funcional del producto.</p>
        <div className="button-row">
          <Link className="button primary" href="/f/antes-de-conocerte">Ver página pública</Link>
          <Link className="button secondary" href="/portal">Ver portal familiar</Link>
        </div>
      </section>
    </main>
  );
}
