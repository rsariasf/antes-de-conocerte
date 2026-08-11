import Link from "next/link";
import { login, signup } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const query = await searchParams;

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-mark">🧸</div>
        <span className="eyebrow">Portal familiar</span>
        <h1>Antes de conocerte</h1>
        <p className="login-intro">Entrá para administrar la lista, las reservas y las palabras que están guardando para el futuro.</p>

        {query.error && <div className="form-error">{query.error}</div>}
        {query.message && <div className="form-message">{query.message}</div>}

        <form className="portal-form" action={login}>
          <label>Email<input type="email" name="email" autoComplete="email" required /></label>
          <label>Contraseña<input type="password" name="password" autoComplete="current-password" required /></label>
          <button className="button primary full" type="submit">Entrar al portal</button>
        </form>

        <details className="signup-details">
          <summary>Es mi primera vez · Crear mi acceso</summary>
          <form className="portal-form compact-form" action={signup}>
            <label>Email invitado<input type="email" name="email" autoComplete="email" required /></label>
            <label>Crear contraseña<input type="password" name="password" minLength={8} autoComplete="new-password" required /></label>
            <button className="button secondary full" type="submit">Crear cuenta</button>
            <small>El email debe haber sido invitado previamente a una familia.</small>
          </form>
        </details>

        <Link href="/" className="login-home">← Volver al inicio</Link>
      </section>
    </main>
  );
}
