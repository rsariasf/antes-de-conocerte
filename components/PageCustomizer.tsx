"use client";

import { useState } from "react";
import { ESSENTIAL_PALETTES, ESSENTIAL_THEMES, paletteById, paletteStyle, themeById } from "@/lib/design-system";
import { updatePageSettings } from "@/app/portal/actions";

type Props = {
  plan: "essential" | "personalized";
  slug: string;
  settings: {
    theme: string;
    palette: string;
    page_title: string;
    subtitle: string;
    welcome_text: string | null;
    closing_text: string | null;
  };
};

export function PageCustomizer({ plan, slug, settings }: Props) {
  const [themeId, setThemeId] = useState(settings.theme);
  const [paletteId, setPaletteId] = useState(settings.palette);
  const [title, setTitle] = useState(settings.page_title);
  const [subtitle, setSubtitle] = useState(settings.subtitle);
  const theme = themeById(themeId);
  const palette = paletteById(paletteId);

  return (
    <form action={updatePageSettings} className="customizer-form">
      <input type="hidden" name="theme" value={themeId} />
      <input type="hidden" name="palette" value={paletteId} />

      <div className="customizer-layout">
        <div className="customizer-controls">
          <div className="config-block">
            <div className="config-title"><span>1</span><div><strong>Elegí tu tema</strong><small>El motivo se aplica a toda la página, el portal familiar, las tarjetas y los detalles.</small></div></div>
            <div className="theme-picker">
              {ESSENTIAL_THEMES.map(item => (
                <button type="button" key={item.id} onClick={() => setThemeId(item.id)} className={`theme-choice${themeId === item.id ? " selected" : ""}`} aria-pressed={themeId === item.id}>
                  <span className="theme-choice-art">{item.emoji}</span>
                  <span><b>{item.name}</b><small>{item.detail}</small></span>
                </button>
              ))}
            </div>
          </div>

          <div className="config-block">
            <div className="config-title"><span>2</span><div><strong>Elegí tu paleta</strong><small>La paleta se aplica a toda la experiencia: portada, secciones, portal, tarjetas, cápsula y cierre.</small></div></div>
            <div className="palette-picker">
              {ESSENTIAL_PALETTES.map(item => (
                <button type="button" key={item.id} onClick={() => setPaletteId(item.id)} className={`palette-choice${paletteId === item.id ? " selected" : ""}`} aria-pressed={paletteId === item.id}>
                  <span className="palette-dots">{item.colors.map(color => <i key={color} style={{ background: color }} />)}</span>
                  <b>{item.name}</b><small>{item.description}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="config-block">
            <div className="config-title"><span>3</span><div><strong>Personalizá tus palabras</strong><small>Podés cambiarlas cuando quieras.</small></div></div>
            <div className="copy-fields">
              <label>Título<input name="page_title" required maxLength={70} value={title} onChange={e => setTitle(e.target.value)} /></label>
              <label>Subtítulo<input name="subtitle" required maxLength={120} value={subtitle} onChange={e => setSubtitle(e.target.value)} /></label>
              <label>Mensaje de bienvenida<textarea name="welcome_text" rows={5} maxLength={900} defaultValue={settings.welcome_text ?? ""} /></label>
              <label>Mensaje de cierre<textarea name="closing_text" rows={4} maxLength={600} defaultValue={settings.closing_text ?? ""} /></label>
            </div>
          </div>

          {plan === "essential" && (
            <div className="upgrade-note"><span>✨</span><div><strong>¿Buscás algo fuera de estas opciones?</strong><p>Colores propios, ilustraciones exclusivas o una identidad completamente diferente forman parte del Plan Personalizado.</p></div></div>
          )}

          <div className="customizer-actions">
            <button className="button primary" type="submit">Guardar diseño</button>
            <a className="button secondary" href={`/f/${slug}`} target="_blank" rel="noreferrer">Abrir página completa ↗</a>
          </div>
        </div>

        <div className="live-preview-wrap">
          <div className="preview-label"><span>Vista previa</span><small>{theme.name} · {palette.name}</small></div>
          <div className={`mini-page-preview theme-${theme.id} palette-${palette.id}`} style={paletteStyle(paletteId)}>
            <div className="mini-nav"><span>☰</span><i>{title || "Antes de conocerte"}</i><span>♡</span></div>
            <div className="mini-hero-art"><span>{theme.left}</span><b>{theme.emoji}</b><span>{theme.right}</span></div>
            <h3>{title || "Antes de conocerte"}</h3>
            <h4>{subtitle || "Ya hay muchas personas queriéndote."}</h4>
            <p>Estamos preparando cada rinconcito para tu llegada.</p>
            <span className="mini-cta">Descubrir nuestra lista ♡</span>
            <div className="mini-card"><i>{theme.emoji}</i><span><b>Un regalo especial</b><small>Lo vamos a necesitar</small></span></div>
          </div>
          <p className="preview-help">La misma identidad se aplica a la página pública y al portal familiar.</p>
        </div>
      </div>
    </form>
  );
}
