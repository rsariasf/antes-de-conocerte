"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export default function ActualizarClavePage() {
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (password.length < 8) {
      setMessage("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (password !== repeat) {
      setMessage("Las contraseñas no coinciden.");
      return;
    }

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setMessage("No pudimos actualizar la contraseña. Volvé a abrir el enlace recibido por email.");
      return;
    }

    setDone(true);
    setMessage("Contraseña actualizada correctamente.");
  }

  return (
    <main className="auth-simple-shell">
      <section className="auth-simple-card">
        <div className="auth-simple-mark">♡</div>
        <p className="eyebrow">PORTAL FAMILIAR</p>
        <h1>Nueva contraseña</h1>

        {done ? (
          <>
            <div className="auth-simple-message success">{message}</div>
            <a className="button primary" href="/login">Entrar al portal</a>
          </>
        ) : (
          <form onSubmit={submit}>
            <label>
              Nueva contraseña
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </label>

            <label>
              Repetir contraseña
              <input
                required
                type="password"
                minLength={8}
                value={repeat}
                onChange={(e) => setRepeat(e.target.value)}
                autoComplete="new-password"
              />
            </label>

            <button className="button primary">Guardar nueva contraseña</button>
            {message ? <div className="auth-simple-message">{message}</div> : null}
          </form>
        )}
      </section>
    </main>
  );
}
