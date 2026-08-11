import Link from "next/link";

export default function FamilyNotFound() {
  return (
    <main className="center-screen">
      <section className="welcome-card">
        <span className="eyebrow">Antes de conocerte</span>
        <h1>Esta página no está disponible</h1>
        <p>Puede que el enlace haya cambiado o que esta familia todavía no haya publicado su página.</p>
        <Link className="button secondary" href="/">Volver al inicio</Link>
      </section>
    </main>
  );
}
