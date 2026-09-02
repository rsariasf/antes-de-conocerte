import type { CSSProperties } from "react";

export const ESSENTIAL_THEMES = [
  // Nuevos motivos principales
  { id: "aviator", name: "Aviador", emoji: "✈️", motif: "✈️", detail: "Avioncitos, nubes, rutas y estrellas.", left: "☁️", right: "✦ ☁️", eyebrow: "Un viaje está por comenzar", secondary: "☁️ ✦" },
  { id: "dinosaurs", name: "Dinosaurios", emoji: "🦕", motif: "🦕", detail: "Dinosaurios bebés, huellitas y naturaleza.", left: "🌿", right: "🦖 🍃", eyebrow: "Una aventura de otro tiempo", secondary: "🌿 🦕" },
  { id: "sea_animals", name: "Animales del mar", emoji: "🐋", motif: "🐋", detail: "Ballenas, peces, burbujas y olas suaves.", left: "🫧", right: "🐠 🌊", eyebrow: "Un pequeño mundo bajo el mar", secondary: "🫧 🌊" },
  { id: "robots", name: "Robots", emoji: "🤖", motif: "🤖", detail: "Robots tiernos, engranajes y pequeñas estrellas.", left: "⚙️", right: "✨ ⚙️", eyebrow: "Pequeñas piezas, un amor enorme", secondary: "⚙️ ✨" },
  { id: "space", name: "El espacio", emoji: "🚀", motif: "🚀", detail: "Astronautas, planetas, cohetes y constelaciones.", left: "🪐", right: "🌙 ✨", eyebrow: "Hasta el infinito y más allá", secondary: "🪐 ✨" },

  // Motivos clásicos que ya estaban disponibles
  { id: "sweet_wait", name: "Dulce Espera", emoji: "🧸", motif: "🧸", detail: "Osito, estrellas, luna y detalles suaves.", left: "☾", right: "★ ✦", eyebrow: "Una pequeña luz que ya ilumina nuestras vidas", secondary: "☾ ✦" },
  { id: "little_forest", name: "Pequeño Bosque", emoji: "🦌", motif: "🦌", detail: "Ciervos, conejitos, hojas y elementos del bosque.", left: "🌿", right: "🍄 🌿", eyebrow: "Un pequeño rincón de naturaleza", secondary: "🌿 🍄" },
  { id: "among_clouds", name: "Entre Nubes", emoji: "☁️", motif: "☁️", detail: "Nubes, lunas, estrellas y arcoíris pastel.", left: "🌙", right: "✨ 🌈", eyebrow: "Un sueño que empieza a tomar forma", secondary: "🌙 ✨" },
  { id: "dream_garden", name: "Jardín de Sueños", emoji: "🌼", motif: "🌼", detail: "Flores silvestres, hojas y mariposas.", left: "🌷", right: "🦋 🌿", eyebrow: "Donde florece una nueva historia", secondary: "🌷 🦋" },
  { id: "little_adventure", name: "Pequeña Aventura", emoji: "🦒", motif: "🦒", detail: "Animalitos amigos, aventura y naturaleza.", left: "🌿", right: "🐘 ⭐", eyebrow: "La aventura más linda está por comenzar", secondary: "🌿 ⭐" },
  { id: "first_stars", name: "Primeras Estrellas", emoji: "🌙", motif: "🌙", detail: "Constelaciones, estrellas y luna.", left: "✦", right: "⭐ ✧", eyebrow: "Una pequeña luz que ya ilumina nuestras vidas", secondary: "✦ ⭐" },
] as const;

export const ESSENTIAL_PALETTES = [
  { id: "sunset", name: "Atardecer", description: "Cálida, dulce y acogedora.", colors: ["#fff4df", "#e9c9a5", "#9b6b4a", "#e5b45c", "#e98389"], vars: { cream: "#fffaf2", paper: "#fffdf9", brown: "#5e3b2d", muted: "#8d7468", pink: "#e98389", pinkSoft: "#f5c8c7", mustard: "#e5b45c", line: "#eadfd4", footerA: "#f5c86f", footerB: "#e4ad51" } },
  { id: "cotton_forest", name: "Bosque de Algodón", description: "Natural, fresca y tranquila.", colors: ["#faf1df", "#cfd1b2", "#98a47d", "#e6c18f", "#9f765c"], vars: { cream: "#fbf8ef", paper: "#fffdf7", brown: "#4f5140", muted: "#777563", pink: "#8f9f77", pinkSoft: "#dce2cc", mustard: "#d8b271", line: "#e4e2d4", footerA: "#d8d6ae", footerB: "#b9c097" } },
  { id: "april_sky", name: "Cielo de Abril", description: "Suave, serena y luminosa.", colors: ["#faf0df", "#cedadd", "#9fb8bd", "#edd0a8", "#d8aa7f"], vars: { cream: "#fbfaf5", paper: "#fffefd", brown: "#52636a", muted: "#77888d", pink: "#8daeb6", pinkSoft: "#d5e3e5", mustard: "#d9b071", line: "#dde5e5", footerA: "#cbdde1", footerB: "#a9c6cc" } },
  { id: "petals", name: "Pétalos", description: "Delicada, romántica y armoniosa.", colors: ["#fff0df", "#efa7a6", "#dd7e84", "#f2b194", "#d99b61"], vars: { cream: "#fff8f1", paper: "#fffdfb", brown: "#6a4641", muted: "#98756f", pink: "#df8589", pinkSoft: "#f4c7c7", mustard: "#dda66a", line: "#eddcd7", footerA: "#f2b59c", footerB: "#dc8e7f" } },
  { id: "honey_cinnamon", name: "Miel y Canela", description: "Cálida, envolvente y reconfortante.", colors: ["#fff0d8", "#e5ae53", "#d48a39", "#c7864e", "#9b6036"], vars: { cream: "#fff9ed", paper: "#fffdf8", brown: "#65432d", muted: "#8c705c", pink: "#c9854d", pinkSoft: "#ecd3b9", mustard: "#dda446", line: "#eadbc9", footerA: "#edbd67", footerB: "#c98545" } },
  { id: "lavender", name: "Lavanda", description: "Tierna, elegante y soñadora.", colors: ["#fbf0df", "#c9bdc9", "#aa96ae", "#e0b7c4", "#a99384"], vars: { cream: "#fbf8f7", paper: "#fffdfc", brown: "#5f4d5f", muted: "#847485", pink: "#a98eaf", pinkSoft: "#ded1e1", mustard: "#d4aa72", line: "#e5dce5", footerA: "#d9c5dc", footerB: "#b7a1bd" } },
] as const;

export type EssentialThemeId = (typeof ESSENTIAL_THEMES)[number]["id"];
export type EssentialPaletteId = (typeof ESSENTIAL_PALETTES)[number]["id"];

export function themeById(id: string) {
  return ESSENTIAL_THEMES.find(theme => theme.id === id) ?? ESSENTIAL_THEMES[0];
}

export function paletteById(id: string) {
  return ESSENTIAL_PALETTES.find(palette => palette.id === id) ?? ESSENTIAL_PALETTES[0];
}

export function paletteStyle(id: string) {
  const palette = paletteById(id).vars;
  return {
    // Variables históricas
    "--cream": palette.cream,
    "--paper": palette.paper,
    "--brown": palette.brown,
    "--muted": palette.muted,
    "--pink": palette.pink,
    "--pink-soft": palette.pinkSoft,
    "--mustard": palette.mustard,
    "--line": palette.line,
    "--footer-a": palette.footerA,
    "--footer-b": palette.footerB,

    // Variables V8/V11. Ahora toda la experiencia usa la misma paleta.
    "--adc-bg": palette.cream,
    "--adc-surface": palette.paper,
    "--adc-ink": palette.brown,
    "--adc-muted": palette.muted,
    "--adc-primary": palette.pink,
    "--adc-secondary": palette.mustard,
    "--adc-soft": palette.pinkSoft,
    "--adc-border": palette.line,
  } as CSSProperties;
}
