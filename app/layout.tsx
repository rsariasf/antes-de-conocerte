import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Antes de conocerte",
  description: "Una página para quienes ya te quieren antes de conocerte.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
