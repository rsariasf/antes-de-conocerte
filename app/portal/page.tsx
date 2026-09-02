import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/login/actions";
import { createProduct, setMessageStatus, updateProduct } from "./actions";
import { PageCustomizer } from "@/components/PageCustomizer";
import { MediaUploader } from "@/components/MediaUploader";
import { paletteById, paletteStyle, themeById } from "@/lib/design-system";

export const dynamic = "force-dynamic";

type Category = { id: string; name: string; icon: string | null; position: number };
type Product = {
  id: string; name: string; description: string | null; category_id: string | null;
  quantity_needed: number; priority: "essential" | "useful" | "extra";
  status: "active" | "hidden" | "completed"; position: number;
  image_path: string | null; purchase_url: string | null;
};
type Reservation = {
  id: string; product_id: string; guest_name: string; guest_last_name: string | null;
  guest_email: string | null; guest_phone: string | null; quantity: number;
  surprise: boolean; status: string; created_at: string;
};
type Message = {
  id: string; reservation_id: string | null; author_name: string; relationship: string | null;
  message: string; status: "stored" | "approved" | "excluded"; created_at: string;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

export default async function PortalPage() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) redirect("/login");

  await supabase.rpc("claim_my_family_invites");

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id, role")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();

  if (!membership) redirect("/login?error=Tu%20cuenta%20no%20tiene%20una%20familia%20asignada.");

  const familyId = membership.family_id;
  const [familyRes, settingsRes, categoriesRes, productsRes, reservationsRes, messagesRes] = await Promise.all([
    supabase.from("families").select("name, slug, plan").eq("id", familyId).single(),
    supabase.from("page_settings").select("theme,palette,page_title,subtitle,welcome_text,closing_text,capsule_mode,hero_image_path").eq("family_id", familyId).single(),
    supabase.from("categories").select("id, name, icon, position").eq("family_id", familyId).order("position"),
    supabase.from("products").select("id,name,description,category_id,quantity_needed,priority,status,position,image_path,purchase_url").eq("family_id", familyId).order("position"),
    supabase.from("reservations").select("id,product_id,guest_name,guest_last_name,guest_email,guest_phone,quantity,surprise,status,created_at").eq("family_id", familyId).eq("status", "active").order("created_at", { ascending: false }),
    supabase.from("messages").select("id,reservation_id,author_name,relationship,message,status,created_at").eq("family_id", familyId).order("created_at", { ascending: false }),
  ]);

  if (familyRes.error) throw new Error(familyRes.error.message);

  const family = familyRes.data;
  const settings = settingsRes.data;
  const categories = (categoriesRes.data ?? []) as Category[];
  const products = (productsRes.data ?? []) as Product[];
  const reservations = (reservationsRes.data ?? []) as Reservation[];
  const messages = (messagesRes.data ?? []) as Message[];

  const reservedByProduct = new Map<string, number>();
  reservations.forEach((reservation) => {
    reservedByProduct.set(reservation.product_id, (reservedByProduct.get(reservation.product_id) ?? 0) + reservation.quantity);
  });
  const reservedUnits = reservations.reduce((sum, item) => sum + item.quantity, 0);
  const neededUnits = products.filter(p => p.status !== "hidden").reduce((sum, item) => sum + item.quantity_needed, 0);
  const approvedMessages = messages.filter(message => message.status === "approved").length;
  const categoryMap = new Map(categories.map(c => [c.id, c]));
  const productMap = new Map(products.map(p => [p.id, p]));
  const theme = themeById(settings?.theme ?? "sweet_wait");
  const palette = paletteById(settings?.palette ?? "sunset");

  return (
    <main className={`portal-page family-themed theme-${theme.id} palette-${palette.id}`} style={paletteStyle(palette.id)}>
      <aside className="sidebar">
        <div className="portal-brand">{settings?.page_title ?? "Antes de conocerte"}</div>
        <nav>
          <a href="#resumen"><b>Resumen</b></a>
          <a href="#mi-pagina">🎨 Mi página</a>
          <a href="#productos">Productos</a>
          <a href="#reservas">Reservas</a>
          <a href="#capsula">💌 Para cuando puedas leerlos</a>
          <Link href="/portal/libro">📖 Libro para el futuro</Link>
        </nav>
        <form action={logout}><button className="sidebar-logout" type="submit">Cerrar sesión</button></form>
      </aside>

      <section className="dashboard">
        <div className="dashboard-head" id="resumen">
          <div>
            <span className="eyebrow">{family.name} · {membership.role}</span>
            <h1>Hola 🤎</h1>
            <p>Así viene creciendo la historia de esta espera.</p>
          </div>
          <Link className="button secondary" href={`/f/${family.slug}`}>Ver página pública</Link>
        </div>

        <div className="stats">
          <div><strong>{products.length}</strong><span>productos</span></div>
          <div><strong>{reservedUnits}/{neededUnits}</strong><span>unidades elegidas</span></div>
          <div><strong>{messages.length}</strong><span>mensajes guardados</span></div>
          <div><strong>{approvedMessages}</strong><span>aprobados para el libro</span></div>
        </div>

        {settings && (
          <section className="portal-section customizer-section" id="mi-pagina">
            <div className="section-heading">
              <div><span className="eyebrow">Plan {family.plan === "essential" ? "Esencial" : "Personalizado"}</span><h2>🎨 Mi página</h2></div>
              <span>{theme.name} · {palette.name}</span>
            </div>
            <p className="section-intro">Elegí la identidad de tu página y ajustá las palabras que van a leer familiares y amigos.</p>
            <PageCustomizer plan={family.plan} slug={family.slug} settings={settings} />
            <div className="portal-media-block">
              <div><span className="eyebrow">Portada</span><h3>Imagen principal</h3><p>Opcional. Si no cargás una foto, se mantiene la ilustración del tema elegido.</p></div>
              <MediaUploader kind="hero" familyId={familyId} currentUrl={settings.hero_image_path} label="Foto o ilustración de portada" />
            </div>
          </section>
        )}

        <section className="portal-section" id="productos">
          <div className="section-heading"><div><span className="eyebrow">Lista</span><h2>Productos</h2></div><span>{products.length} cargados</span></div>

          <details className="portal-details add-product" open={products.length === 0}>
            <summary>＋ Agregar un producto</summary>
            <form className="admin-product-form" action={createProduct}>
              <label>Nombre<input name="name" required placeholder="Ej. Cuna colecho" /></label>
              <label>Categoría<select name="category_id" defaultValue=""><option value="">Sin categoría</option>{categories.map(c => <option value={c.id} key={c.id}>{c.icon} {c.name}</option>)}</select></label>
              <label className="wide">Descripción<textarea name="description" rows={3} placeholder="Preferencias, tamaño, material..." /></label>
              <label>Cantidad<input name="quantity_needed" type="number" min="1" defaultValue="1" /></label>
              <label>Prioridad<select name="priority" defaultValue="useful"><option value="essential">Lo vamos a necesitar</option><option value="useful">Nos vendría muy bien</option><option value="extra">Un lindo extra</option></select></label>
              <label>Orden<input name="position" type="number" min="0" defaultValue={products.length + 1} /></label>
              <label className="wide">Link sugerido<input name="purchase_url" type="url" placeholder="https://..." /></label>
              <div className="wide upload-after-create"><strong>Foto del producto</strong><span>Primero guardá el producto y después podrás subir su foto desde la tarjeta.</span></div>
              <button className="button primary" type="submit">Guardar producto</button>
            </form>
          </details>

          <div className="admin-products">
            {products.map(product => {
              const reserved = reservedByProduct.get(product.id) ?? 0;
              const category = product.category_id ? categoryMap.get(product.category_id) : null;
              return (
                <details className="portal-details product-admin-card" key={product.id}>
                  <summary>
                    <span>{category?.icon ?? "🎁"} <b>{product.name}</b></span>
                    <span>{reserved}/{product.quantity_needed} · {product.status === "hidden" ? "Oculto" : "Publicado"}</span>
                  </summary>
                  <form className="admin-product-form" action={updateProduct}>
                    <input type="hidden" name="product_id" value={product.id} />
                    <label>Nombre<input name="name" required defaultValue={product.name} /></label>
                    <label>Categoría<select name="category_id" defaultValue={product.category_id ?? ""}><option value="">Sin categoría</option>{categories.map(c => <option value={c.id} key={c.id}>{c.icon} {c.name}</option>)}</select></label>
                    <label className="wide">Descripción<textarea name="description" rows={3} defaultValue={product.description ?? ""} /></label>
                    <label>Cantidad<input name="quantity_needed" type="number" min="1" defaultValue={product.quantity_needed} /></label>
                    <label>Prioridad<select name="priority" defaultValue={product.priority}><option value="essential">Lo vamos a necesitar</option><option value="useful">Nos vendría muy bien</option><option value="extra">Un lindo extra</option></select></label>
                    <label>Estado<select name="status" defaultValue={product.status}><option value="active">Publicado</option><option value="hidden">Oculto</option><option value="completed">Completado</option></select></label>
                    <label>Orden<input name="position" type="number" min="0" defaultValue={product.position} /></label>
                    <label className="wide">Link sugerido<input name="purchase_url" type="url" defaultValue={product.purchase_url ?? ""} /></label>
                    <input type="hidden" name="image_path" value={product.image_path ?? ""} />
                    <div className="wide"><MediaUploader kind="product" familyId={familyId} recordId={product.id} currentUrl={product.image_path} /></div>
                    <button className="button primary" type="submit">Guardar cambios</button>
                  </form>
                </details>
              );
            })}
          </div>
        </section>

        <section className="portal-section" id="reservas">
          <div className="section-heading"><div><span className="eyebrow">Privado</span><h2>Reservas</h2></div><span>{reservations.length}</span></div>
          <div className="reservation-admin-list">
            {reservations.length === 0 && <div className="empty-state">Todavía no hay reservas.</div>}
            {reservations.map(reservation => {
              const product = productMap.get(reservation.product_id);
              return (
                <article className="reservation-admin-card" key={reservation.id}>
                  <div><span className="eyebrow">{product?.name ?? "Producto"}</span><h3>{reservation.surprise ? "Sorpresa para ustedes 🤎" : `${reservation.guest_name} ${reservation.guest_last_name ?? ""}`}</h3></div>
                  <div className="reservation-admin-meta"><span>{reservation.quantity} unidad{reservation.quantity === 1 ? "" : "es"}</span><span>{formatDate(reservation.created_at)}</span></div>
                  {!reservation.surprise && <p>{reservation.guest_email ?? reservation.guest_phone ?? "Sin contacto informado"}</p>}
                  {reservation.surprise && <p>La identidad se mantiene oculta en el portal para conservar la sorpresa.</p>}
                </article>
              );
            })}
          </div>
        </section>

        <section className="portal-section" id="libro">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Recuerdo imprimible</span>
              <h2>📖 Libro para el futuro</h2>
            </div>
            <span>{approvedMessages} mensaje{approvedMessages === 1 ? "" : "s"} aprobado{approvedMessages === 1 ? "" : "s"}</span>
          </div>

          <p className="section-intro">
            Reuní los mensajes aprobados de la cápsula en un libro para conservar,
            imprimir o guardar como PDF.
          </p>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="button primary" href="/portal/libro">
              Ver y preparar el libro
            </Link>
            <Link className="button secondary" href="/portal/libro/imprimir">
              Versión imprimible / PDF
            </Link>
          </div>
        </section>

        <section className="portal-section" id="capsula">
          <div className="section-heading"><div><span className="eyebrow">Cápsula · {settings?.capsule_mode === "closed" ? "cerrada" : "supervisada"}</span><h2>💌 Para cuando puedas leerlos</h2></div><span>{messages.length} mensajes</span></div>
          {settings?.capsule_mode === "closed" ? (
            <div className="capsule-closed"><strong>🔒 {messages.length} mensajes guardados</strong><p>La cápsula está cerrada. El contenido no se muestra en este portal.</p></div>
          ) : (
            <div className="capsule-list">
              {messages.length === 0 && <div className="empty-state">Todavía no hay mensajes guardados.</div>}
              {messages.map(message => (
                <article className="capsule-card" key={message.id}>
                  <div className="capsule-head"><div><strong>{message.author_name}</strong>{message.relationship && <span> · {message.relationship}</span>}</div><small>{formatDate(message.created_at)}</small></div>
                  <p>“{message.message}”</p>
                  <form className="message-actions" action={setMessageStatus}>
                    <input type="hidden" name="message_id" value={message.id} />
                    <button name="status" value="approved" className={message.status === "approved" ? "active-choice" : ""}>✓ Incluir en el libro</button>
                    <button name="status" value="excluded" className={message.status === "excluded" ? "active-choice" : ""}>No incluir</button>
                    <button name="status" value="stored" className={message.status === "stored" ? "active-choice" : ""}>Guardar sin decidir</button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}