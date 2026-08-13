"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updateFamily(formData: FormData) {
  const familyId = String(formData.get("family_id") || "");
  const name = String(formData.get("name") || "").trim();
  const plan = String(formData.get("plan") || "essential");
  const status = String(formData.get("status") || "active");

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_family", {
    p_family_id: familyId,
    p_name: name,
    p_plan: plan,
    p_status: status,
  });

  if (error) {
    redirect(`/admin/familias/${familyId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/admin/familias");
  revalidatePath(`/admin/familias/${familyId}`);
  redirect(`/admin/familias/${familyId}?saved=1`);
}

export async function createInvite(formData: FormData) {
  const familyId = String(formData.get("family_id") || "");
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const role = String(formData.get("role") || "parent");

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_create_family_invite", {
    p_family_id: familyId,
    p_email: email,
    p_role: role,
  });

  if (error) {
    redirect(`/admin/familias/${familyId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(`/admin/familias/${familyId}`);
  redirect(`/admin/familias/${familyId}?invite=1`);
}

export async function deletePendingInvite(formData: FormData) {
  const familyId = String(formData.get("family_id") || "");
  const inviteId = String(formData.get("invite_id") || "");

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_delete_pending_invite", {
    p_invite_id: inviteId,
  });

  if (error) {
    redirect(`/admin/familias/${familyId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(`/admin/familias/${familyId}`);
  redirect(`/admin/familias/${familyId}?invite_deleted=1`);
}
