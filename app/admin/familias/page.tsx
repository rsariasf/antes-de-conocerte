import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function statusLabel(status: string) {
  if (status === "active") return "Activa";
  if (status === "suspended") return "Pausada";
  if (status === "archived") return "Archivada";
  return status;
}

export default async function FamiliasAdminPage() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) redirect("/login");

  const { data, error } = await supabase.rpc("admin_family_overview");
  const families = Array.isArray(data) ? data : [];

  return (
    <main className="families-admin-shell">
      <header className="families-admin-head">
        <div>
          <span className="eyebrow">Administración de plataforma</span>
          <h1>Familias</h1>
          <p>Clientes y espacios creados en Antes de conocerte.</p>
        </div>
        <Link className="button primary" href="/admin/familias/nueva">＋ Nueva familia</Link>
      </header>

      {error ? (
        <div className="admin-alert error">No pudimos cargar las familias. {error.message}</div>
      ) : null}

      <section className="families-overview-stats">
        <div><strong>{families.length}</strong><span>familias</span></div>
        <div><strong>{families.filter((f: any) => f.status === "active").length}</strong><span>activas</span></div>
        <div><strong>{families.reduce((s: number, f: any) => s + Number(f.reservations || 0), 0)}</strong><span>reservas</span></div>
        <div><strong>{families.reduce((s: number, f: any) => s + Number(f.messages || 0), 0)}</strong><span>mensajes</span></div>
      </section>

      <section className="families-table-wrap">
        <div className="families-table families-table-header">
          <span>Familia</span>
          <span>Plan / Estado</span>
          <span>Actividad</span>
          <span>Responsable</span>
          <span></span>
        </div>

        {families.map((family: any) => (
          <article className="families-table family-row" key={family.id}>
            <div>
              <strong>{family.name}</strong>
              <small>/{family.slug}</small>
            </div>

            <div className="family-plan-status">
              <span className="family-chip">{family.plan === "essential" ? "Esencial" : "Personalizado"}</span>
              <span className={`family-status status-${family.status}`}>{statusLabel(family.status)}</span>
            </div>

            <div className="family-activity">
              <span><b>{family.products}</b> regalos</span>
              <span><b>{family.reservations}</b> reservas</span>
              <span><b>{family.messages}</b> mensajes</span>
            </div>

            <div className="family-owner">
              {family.ownerEmail || <span className="muted">Sin responsable</span>}
            </div>

            <div className="family-row-actions">
              <Link href={`/f/${family.slug}`} target="_blank">Página ↗</Link>
              <Link className="button secondary small" href={`/admin/familias/${family.id}`}>Gestionar</Link>
            </div>
          </article>
        ))}

        {families.length === 0 && !error ? (
          <div className="empty-state">Todavía no hay familias creadas.</div>
        ) : null}
      </section>
    </main>
  );
}
