import { paletteById, themeById } from "@/lib/design-system";

export function PublicHero({
  theme,
  palette,
  title,
  subtitle,
  welcome,
  coverUrl,
}: {
  theme: string;
  palette: string;
  title: string;
  subtitle: string;
  welcome: string;
  coverUrl?: string | null;
}) {
  const t = themeById(theme);
  const p = paletteById(palette);

  return (
    <section
      className={`adc-hero adc-theme-${t.id} theme-${t.id}`}
      style={{
        ["--adc-bg" as any]: p.vars.cream,
        ["--adc-surface" as any]: p.vars.paper,
        ["--adc-ink" as any]: p.vars.brown,
        ["--adc-muted" as any]: p.vars.muted,
        ["--adc-primary" as any]: p.vars.pink,
        ["--adc-secondary" as any]: p.vars.mustard,
        ["--adc-soft" as any]: p.vars.pinkSoft,
        ["--adc-border" as any]: p.vars.line,
      }}
    >
      <div className="adc-floating adc-floating-a">{t.left}</div>
      <div className="adc-floating adc-floating-b">{t.right}</div>

      <div className="adc-hero-art" aria-hidden>
        {coverUrl ? (
          <img src={coverUrl} alt="" className="adc-cover-image" />
        ) : (
          <>
            <div className="adc-motif-halo" />
            <div className="adc-theme-motif">{t.motif}</div>
          </>
        )}
      </div>

      <div className="adc-eyebrow">{t.eyebrow}</div>
      <h1 className="adc-display">{title}</h1>
      <p className="adc-subtitle">{subtitle}</p>
      <p className="adc-welcome">{welcome}</p>

      <a className="adc-primary-button" href="#regalos">
        Descubrir nuestra lista <span>♡</span>
      </a>

      <div className="adc-scroll-cue">⌄</div>
    </section>
  );
}
