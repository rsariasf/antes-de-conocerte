"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export default function RecuperarClavePage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    const redirectTo = `${window.location.origin}/auth/callback?next=/actualizar-clave`;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

    setBusy(false);
    setMessage(
      error
        ? "No pudimos enviar el correo. Intentá nuevamente más tarde."
        : "Si el email está registrado, recibirás un enlace para cambiar tu contraseña."
    );
  }

  return (
    <main className="auth-simple-shell">
      <section className="auth-simple-card">
        <div className="auth-simple-mark">♡</div>
        <p className="eyebrow">PORTAL FAMILIAR</p>
        <h1>Recuperar contraseña</h1>
        <p>Ingresá el email de tu cuenta y te enviaremos un enlace para elegir una nueva contraseña.</p>

        <form onSubmit={submit}>
          <label>
            Email
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>

          <button className="button primary" disabled={busy}>
            {busy ? "Enviando..." : "Enviar enlace"}
          </button>
        </form>

        {message ? <div className="auth-simple-message">{message}</div> : null}

        <a href="/login">← Volver al ingreso</a>
      </section>
    </main>
  );
}
