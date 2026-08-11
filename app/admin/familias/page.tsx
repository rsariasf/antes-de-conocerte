import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function FamiliasAdminPage() {
  const supabase = await createClient();

  const { data: families, error } = await supabase.rpc("admin_list_families");

  return (
    <main style={{maxWidth:980,margin:"48px auto",padding:"0 20px",fontFamily:"system-ui"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap"}}>
        <div>
          <h1 style={{fontFamily:"Georgia,serif",fontSize:42,margin:0}}>Familias</h1>
          <p style={{color:"#6f6259"}}>Clientes y espacios creados en Antes de conocerte.</p>
        </div>

        <Link
          href="/admin/familias/nueva"
          style={{
            padding:"12px 16px",
            border:"1px solid #cbb9a8",
            borderRadius:12,
            textDecoration:"none",
            color:"#633b2c"
          }}
        >
          ＋ Nueva familia
        </Link>
      </div>

      {error ? (
        <div style={{
          marginTop:24,
          padding:16,
          border:"1px solid #e7b7b0",
          background:"#fff1ef",
          borderRadius:14,
          color:"#9e3e37"
        }}>
          No pudimos cargar las familias. {error.message}
        </div>
      ) : null}

      <div style={{display:"grid",gap:12,marginTop:28}}>
        {(families || []).map((f:any) => (
          <div
            key={f.id}
            style={{
              padding:18,
              border:"1px solid #eadfd5",
              borderRadius:16,
              background:"#fffaf5"
            }}
          >
            <strong>{f.name}</strong>

            <div style={{color:"#75685f",marginTop:6}}>
              {f.plan} · {f.status}
            </div>

            <div style={{marginTop:8}}>
              <Link href={`/f/${f.slug}`}>Ver página pública →</Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
