"use client";

export function PrintBookButton() {
  return (
    <button className="print-book-button no-print" type="button" onClick={() => window.print()}>
      Imprimir / Guardar como PDF
    </button>
  );
}
