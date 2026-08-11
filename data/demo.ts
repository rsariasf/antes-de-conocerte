export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  quantityNeeded: number;
  quantityReserved: number;
  priority: "essential" | "useful" | "extra";
  emoji: string;
};

export const family = {
  id: "family-001",
  slug: "antes-de-conocerte",
  title: "Antes de conocerte",
  subtitle: "Ya hay muchas personas queriéndote.",
  theme: "sweet_wait",
  palette: "sunset",
};

export const products: Product[] = [
  { id: "cuna", name: "Cuna de madera", description: "Funcional y segura, de madera natural.", category: "Habitación", quantityNeeded: 1, quantityReserved: 0, priority: "essential", emoji: "🛏️" },
  { id: "movil", name: "Móvil de cuna", description: "Música suave y movimiento.", category: "Habitación", quantityNeeded: 1, quantityReserved: 0, priority: "useful", emoji: "🌙" },
  { id: "manta", name: "Manta tejida", description: "Suave y abrigadita para sus sueños.", category: "Ropita", quantityNeeded: 2, quantityReserved: 2, priority: "essential", emoji: "🧶" },
  { id: "comoda", name: "Cómoda con cambiador", description: "Práctica y segura para el día a día.", category: "Habitación", quantityNeeded: 1, quantityReserved: 1, priority: "essential", emoji: "🧺" },
  { id: "banera", name: "Bañera", description: "Cómoda y antideslizante.", category: "Baño", quantityNeeded: 3, quantityReserved: 1, priority: "useful", emoji: "🛁" }
];

export const messages = [
  { id: "m1", author: "Laura", status: "approved", createdAt: "10/08/2026", text: "Que siempre encuentres personas que te hagan sentir en casa." },
  { id: "m2", author: "Martín", status: "stored", createdAt: "10/08/2026", text: "Ojalá conserves siempre la curiosidad con la que te estamos esperando." },
  { id: "m3", author: "Sofía", status: "stored", createdAt: "10/08/2026", text: "Todavía no nos conocemos, pero ya tengo muchas aventuras pensadas para vos." }
];
