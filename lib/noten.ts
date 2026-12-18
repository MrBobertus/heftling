import type { Note } from "@/lib/models";

export interface Fach {
  name: string;
  noten: Note[];
  schnitt: number;
}

export function durchschnitt(werte: number[]): number | null {
  if (werte.length === 0) return null;
  return werte.reduce((summe, w) => summe + w, 0) / werte.length;
}

// Noten nach Fach gruppieren (Groß-/Kleinschreibung egal) und Schnitt pro Fach berechnen
export function nachFach(noten: Note[]): Fach[] {
  const faecher = new Map<string, Note[]>();
  for (const note of noten) {
    const schluessel = note.fach.trim().toLowerCase();
    faecher.set(schluessel, [...(faecher.get(schluessel) ?? []), note]);
  }
  return [...faecher.values()]
    .map((liste) => ({
      name: liste[0].fach.trim(),
      noten: liste,
      schnitt: durchschnitt(liste.map((n) => n.note))!,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "de"));
}

// Gesamtschnitt = Durchschnitt der Fächer, damit ein Fach mit vielen Noten nicht mehr zählt
export function gesamtschnitt(faecher: Fach[]): number | null {
  return durchschnitt(faecher.map((f) => f.schnitt));
}

// 2.345 -> "2,35"
export function schnittAnzeigen(wert: number | null): string {
  if (wert === null) return "–";
  return wert.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// 2 -> "2", 2.5 -> "2,5"
export function noteAnzeigen(wert: number): string {
  return wert.toLocaleString("de-DE", { maximumFractionDigits: 1 });
}

// "2026-12-14" -> "14.12.2026"
export function datumAnzeigen(text: string): string {
  const [jahr, monat, tag] = text.slice(0, 10).split("-");
  return `${tag}.${monat}.${jahr}`;
}
