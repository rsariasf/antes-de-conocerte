"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export function BootstrapAdminButton() {
  const [message, setMessage] = useState("");

  async function run() {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    const { data, error } = await supabase.rpc("bootstrap_first_platform_admin");

    if (error || !data) {
      setMessage("No pudimos activar el administrador de plataforma.");
      return;
    }

    setMessage("Administrador de plataforma activado.");
  }

  return (
    <div>
      <button type="button" className="button primary" onClick={run}>
        Activar administrador de plataforma
      </button>
      {message ? <p>{message}</p> : null}
    </div>
  );
}
