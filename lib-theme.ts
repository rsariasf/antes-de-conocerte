
export const THEME_META = {
  sweet_wait: {
    name: "Dulce Espera",
    motif: "🧸",
    secondary: "☾ ✦",
    eyebrow: "Un pedacito de amor para tu llegada",
  },
  little_forest: {
    name: "Pequeño Bosque",
    motif: "🦌",
    secondary: "🌿 𖥧",
    eyebrow: "Una historia que empieza entre hojas y abrazos",
  },
  among_clouds: {
    name: "Entre Nubes",
    motif: "☁️",
    secondary: "☾ ✧",
    eyebrow: "Soñándote mucho antes de conocerte",
  },
  dream_garden: {
    name: "Jardín de Sueños",
    motif: "🌼",
    secondary: "❀ 𓆸",
    eyebrow: "Flores, deseos y mucho amor para vos",
  },
  little_adventure: {
    name: "Pequeña Aventura",
    motif: "🦒",
    secondary: "✦ 🌿",
    eyebrow: "La aventura más linda está por comenzar",
  },
  first_stars: {
    name: "Primeras Estrellas",
    motif: "🌙",
    secondary: "✦ ⋆",
    eyebrow: "Una pequeña luz que ya ilumina nuestras vidas",
  },
} as const;

export const PALETTES = {
  sunset: {
    bg: "#fff8ef",
    surface: "#fffdf9",
    ink: "#654030",
    muted: "#9b7562",
    primary: "#e9878e",
    secondary: "#e9b458",
    soft: "#f8e5d7",
    border: "#ead7c8",
  },
  cotton_forest: {
    bg: "#f8f5ed",
    surface: "#fffdf8",
    ink: "#4f5945",
    muted: "#7c846f",
    primary: "#98a680",
    secondary: "#c9a77c",
    soft: "#e9ecdf",
    border: "#d9dfcf",
  },
  april_sky: {
    bg: "#f7f6f1",
    surface: "#fffefa",
    ink: "#53676b",
    muted: "#829397",
    primary: "#9bb5bd",
    secondary: "#d9b58e",
    soft: "#e7eff1",
    border: "#d6e0e2",
  },
  petals: {
    bg: "#fff7f2",
    surface: "#fffdfb",
    ink: "#774d49",
    muted: "#a67a75",
    primary: "#e59a9c",
    secondary: "#dba579",
    soft: "#f8e3de",
    border: "#efd4cd",
  },
  honey_cinnamon: {
    bg: "#fff8e9",
    surface: "#fffdf6",
    ink: "#6b472d",
    muted: "#987354",
    primary: "#dda957",
    secondary: "#bf7c42",
    soft: "#f5e3bf",
    border: "#ead1a8",
  },
  lavender: {
    bg: "#faf7fb",
    surface: "#fffdfd",
    ink: "#65566d",
    muted: "#91839a",
    primary: "#b7a0bd",
    secondary: "#d3aeb8",
    soft: "#eee5ef",
    border: "#dfd4e2",
  },
} as const;

export type ThemeKey = keyof typeof THEME_META;
export type PaletteKey = keyof typeof PALETTES;
