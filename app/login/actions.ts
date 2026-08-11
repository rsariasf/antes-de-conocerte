"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function loginError(message: string) {
  redirect(`/login?error=${encodeURIComponent(message)}`);
}

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) loginError("Completá email y contraseña.");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) loginError("No pudimos iniciar sesión. Revisá tus datos.");

  await supabase.rpc("claim_my_family_invites");
  redirect("/portal");
}

export async function signup(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || password.length < 8) {
    redirect(`/login?error=${encodeURIComponent("Usá un email válido y una contraseña de al menos 8 caracteres.")}`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) loginError(error.message);

  if (data.session) {
    await supabase.rpc("claim_my_family_invites");
    redirect("/portal");
  }

  redirect(`/login?message=${encodeURIComponent("Cuenta creada. Revisá tu correo para confirmar el email y luego iniciá sesión.")}`);
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
