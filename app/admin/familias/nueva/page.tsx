import Link from "next/link";

export default function NuevaFamiliaPage() {
  return (
    <main style={{maxWidth:760,margin:"48px auto",padding:"0 20px",fontFamily:"system-ui"}}>
      <Link href="/admin">← Volver al administrador</Link>
      <h1 style={{fontFamily:"Georgia,serif",fontSize:42,marginBottom:8}}>Nueva familia</h1>
      <p style={{color:"#6f6259"}}>Creá el espacio, elegí el plan inicial y dejá preparada la invitación del responsable.</p>

      <form action="/api/admin/families" method="post" style={{display:"grid",gap:18,marginTop:30}}>
        <label>Nombre de la familia
          <input required name="name" placeholder="Familia Gómez" style={input}/>
        </label>
        <label>Email del responsable
          <input required type="email" name="owner_email" placeholder="familia@ejemplo.com" style={input}/>
        </label>
        <label>Plan
          <select name="plan" defaultValue="essential" style={input}>
            <option value="essential">Esencial</option>
            <option value="personalized">Personalizado</option>
          </select>
        </label>
        <label>Tema inicial
          <select name="theme" defaultValue="sweet_wait" style={input}>
            <option value="sweet_wait">Dulce Espera</option>
            <option value="little_forest">Pequeño Bosque</option>
            <option value="among_clouds">Entre Nubes</option>
            <option value="dream_garden">Jardín de Sueños</option>
            <option value="little_adventure">Pequeña Aventura</option>
            <option value="first_stars">Primeras Estrellas</option>
          </select>
        </label>
        <label>Paleta inicial
          <select name="palette" defaultValue="sunset" style={input}>
            <option value="sunset">Atardecer</option>
            <option value="cotton_forest">Bosque de Algodón</option>
            <option value="april_sky">Cielo de Abril</option>
            <option value="petals">Pétalos</option>
            <option value="honey_cinnamon">Miel y Canela</option>
            <option value="lavender">Lavanda</option>
          </select>
        </label>
        <button style={{...input,cursor:"pointer",fontWeight:700}}>Crear familia</button>
      </form>
    </main>
  );
}
const input={display:"block",width:"100%",boxSizing:"border-box" as const,marginTop:7,padding:"13px 14px",border:"1px solid #d8cec4",borderRadius:12,background:"#fffaf5"};
