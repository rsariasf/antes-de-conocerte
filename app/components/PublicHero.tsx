
import { THEME_META, PALETTES, ThemeKey, PaletteKey } from "@/lib-theme";

export function PublicHero({
  theme,
  palette,
  title,
  subtitle,
  welcome,
  coverUrl,
}: {
  theme: ThemeKey;
  palette: PaletteKey;
  title: string;
  subtitle: string;
  welcome: string;
  coverUrl?: string | null;
}) {
  const t = THEME_META[theme] ?? THEME_META.sweet_wait;
  const p = PALETTES[palette] ?? PALETTES.sunset;

  return (
    <section
      className={`adc-hero adc-theme-${theme}`}
      style={{
        ["--adc-bg" as any]: p.bg,
        ["--adc-surface" as any]: p.surface,
        ["--adc-ink" as any]: p.ink,
        ["--adc-muted" as any]: p.muted,
        ["--adc-primary" as any]: p.primary,
        ["--adc-secondary" as any]: p.secondary,
        ["--adc-soft" as any]: p.soft,
        ["--adc-border" as any]: p.border,
      }}
    >
      <div className="adc-floating adc-floating-a">{t.secondary.split(" ")[0]}</div>
      <div className="adc-floating adc-floating-b">{t.secondary.split(" ").slice(-1)}</div>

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
