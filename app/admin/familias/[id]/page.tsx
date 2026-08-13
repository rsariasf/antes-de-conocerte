import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createInvite, deletePendingInvite, updateFamily } from "../actions";

export const dynamic = "force-dynamic";

function dateLabel(value?: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default async function FamilyAdminDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) redirect("/login");

  const { data, error } = await supabase.rpc("admin_get_family_detail", {
    p_family_id: id,
  });

  if (error || !data) {
    if (error?.message?.includes("FAMILY_NOT_FOUND")) notFound();
    return (
      <main className="family-admin-detail">
        <Link href="/admin/familias">← Familias</Link>
        <div className="admin-alert error">{error?.message || "No pudimos cargar la familia."}</div>
      </main>
    );
  }

  const family = data.family;
  const baby = data.baby || {};
  const settings = data.settings || {};
  const stats = data.stats || {};
  const members = Array.isArray(data.members) ? data.members : [];
  const invites = Array.isArray(data.invites) ? data.invites : [];

  return (
    <main className="family-admin-detail">
      <div className="family-detail-topbar">
        <Link href="/admin/familias">← Volver a familias</Link>
        <div className="family-detail-links">
          <Link href={`/f/${family.slug}`} target="_blank">Ver página pública ↗</Link>
        </div>
      </div>

      <header className="family-detail-hero">
        <div>
          <span className="eyebrow">Cliente · Alta {dateLabel(family.createdAt)}</span>
          <h1>{family.name}</h1>
          <p>/{family.slug}</p>
        </div>
        <div className="family-detail-badges">
          <span>{family.plan === "essential" ? "Plan Esencial" : "Plan Personalizado"}</span>
          <span>{family.status === "active" ? "Activa" : family.status === "suspended" ? "Pausada" : "Archivada"}</span>
        </div>
      </header>

      {query.saved ? <div className="admin-alert success">Cambios guardados.</div> : null}
      {query.invite ? <div className="admin-alert success">Invitación registrada.</div> : null}
      {query.invite_deleted ? <div className="admin-alert success">Invitación pendiente eliminada.</div> : null}
      {query.error ? <div className="admin-alert error">{String(query.error)}</div> : null}

      <section className="family-detail-stats">
        <div><strong>{stats.products || 0}</strong><span>productos</span></div>
        <div><strong>{stats.reservations || 0}</strong><span>reservas</span></div>
        <div><strong>{stats.messages || 0}</strong><span>mensajes</span></div>
        <div><strong>{stats.approvedMessages || 0}</strong><span>para el libro</span></div>
      </section>

      <div className="family-admin-grid">
        <section className="admin-card">
          <div className="section-heading">
            <div><span className="eyebrow">Comercial</span><h2>Datos generales</h2></div>
          </div>

          <form className="family-admin-form" action={updateFamily}>
            <input type="hidden" name="family_id" value={family.id} />

            <label>
              Nombre de la familia
              <input name="name" required defaultValue={family.name} />
            </label>

            <label>
              Plan
              <select name="plan" defaultValue={family.plan}>
                <option value="essential">Esencial</option>
                <option value="personalized">Personalizado</option>
              </select>
            </label>

            <label>
              Estado
              <select name="status" defaultValue={family.status}>
                <option value="active">Activa</option>
                <option value="suspended">Pausada</option>
                <option value="archived">Archivada</option>
              </select>
            </label>

            <button className="button primary" type="submit">Guardar cambios</button>
          </form>
        </section>

        <section className="admin-card">
          <div className="section-heading">
            <div><span className="eyebrow">Página</span><h2>Configuración actual</h2></div>
          </div>

          <dl className="family-data-list">
            <div><dt>Título</dt><dd>{settings.pageTitle || "—"}</dd></div>
            <div><dt>Tema</dt><dd>{settings.theme || "—"}</dd></div>
            <div><dt>Paleta</dt><dd>{settings.palette || "—"}</dd></div>
            <div><dt>Cápsula</dt><dd>{settings.capsuleMode === "closed" ? "Cerrada" : "Supervisada"}</dd></div>
            <div><dt>Acceso</dt><dd>{settings.accessMode || "link"}</dd></div>
            <div><dt>Buscadores</dt><dd>{settings.searchIndexing ? "Indexable" : "No indexada"}</dd></div>
          </dl>
        </section>

        <section className="admin-card">
          <div className="section-heading">
            <div><span className="eyebrow">Bebé</span><h2>Perfil</h2></div>
          </div>

          <dl className="family-data-list">
            <div><dt>Nombre</dt><dd>{baby.name || "Todavía no informado"}</dd></div>
            <div><dt>Fecha esperada</dt><dd>{dateLabel(baby.expectedBirthDate)}</dd></div>
            <div><dt>Nacimiento</dt><dd>{dateLabel(baby.birthDate)}</dd></div>
          </dl>
        </section>

        <section className="admin-card">
          <div className="section-heading">
            <div><span className="eyebrow">Accesos</span><h2>Responsables</h2></div>
          </div>

          <div className="admin-member-list">
            {members.map((member: any) => (
              <div className="admin-member-row" key={`${member.userId}-${member.role}`}>
                <div><strong>{member.email}</strong><small>Usuario activo</small></div>
                <span>{member.role === "owner" ? "Owner" : "Padre/Madre"}</span>
              </div>
            ))}

            {members.length === 0 ? <div className="empty-state">Todavía no hay usuarios vinculados.</div> : null}
          </div>

          <h3 className="admin-subheading">Invitaciones</h3>

          <div className="admin-invite-list">
            {invites.map((invite: any) => (
              <div className="admin-member-row" key={invite.id}>
                <div>
                  <strong>{invite.email}</strong>
                  <small>{invite.acceptedAt ? `Aceptada ${dateLabel(invite.acceptedAt)}` : `Pendiente · creada ${dateLabel(invite.createdAt)}`}</small>
                </div>
                <span>{invite.role}</span>
                {!invite.acceptedAt ? (
                  <form action={deletePendingInvite}>
                    <input type="hidden" name="family_id" value={family.id} />
                    <input type="hidden" name="invite_id" value={invite.id} />
                    <button className="text-danger" type="submit">Eliminar</button>
                  </form>
                ) : null}
              </div>
            ))}
          </div>

          <form className="family-admin-form compact" action={createInvite}>
            <input type="hidden" name="family_id" value={family.id} />
            <label>
              Email
              <input name="email" type="email" required placeholder="persona@ejemplo.com" />
            </label>
            <label>
              Rol
              <select name="role" defaultValue="parent">
                <option value="parent">Padre/Madre</option>
                <option value="owner">Owner</option>
              </select>
            </label>
            <button className="button secondary" type="submit">Agregar invitación</button>
          </form>

          <p className="admin-note">
            Esta acción registra la invitación dentro del sistema. La persona puede crear su acceso desde la pantalla de login usando exactamente ese email.
          </p>
        </section>
      </div>
    </main>
  );
}
