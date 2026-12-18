// Hilfsfunktionen rund um Wochen und Datum.
// Gerechnet wird mit "YYYY-MM-DD"-Strings in UTC, damit keine Zeitzone dazwischenfunkt.

const TAG_MS = 24 * 60 * 60 * 1000;

export function datumLesen(text: string): Date {
  const [jahr, monat, tag] = text.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(jahr, monat - 1, tag));
}

export function datumAlsText(datum: Date): string {
  return datum.toISOString().slice(0, 10);
}

// "2026-12-14" -> "14.12.2026"
export function datumAnzeigen(text: string): string {
  const [jahr, monat, tag] = text.slice(0, 10).split("-");
  return `${tag}.${monat}.${jahr}`;
}

export function tageAddieren(datum: Date, tage: number): Date {
  return new Date(datum.getTime() + tage * TAG_MS);
}

// Montag der Woche, in der das Datum liegt
export function wochenMontag(datum: Date): Date {
  const wochentag = (datum.getUTCDay() + 6) % 7; // Mo = 0 ... So = 6
  return tageAddieren(datum, -wochentag);
}

// ISO-Kalenderwoche
export function kalenderwoche(datum: Date): number {
  const donnerstag = tageAddieren(wochenMontag(datum), 3);
  const jahresanfang = new Date(Date.UTC(donnerstag.getUTCFullYear(), 0, 1));
  return Math.floor((donnerstag.getTime() - jahresanfang.getTime()) / TAG_MS / 7) + 1;
}

// Heutiges Datum in Deutschland als "YYYY-MM-DD"
export function heuteAlsText(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
}

// Montag bis Freitag einer Woche als Text, z. B. für den Hinweis beim Anlegen
export function wocheAnzeigen(text: string): string {
  const montag = wochenMontag(datumLesen(text));
  const freitag = tageAddieren(montag, 4);
  return `KW ${kalenderwoche(montag)}: ${datumAnzeigen(datumAlsText(montag))} – ${datumAnzeigen(datumAlsText(freitag))}`;
}

// Wochen (jeweils der Montag) zwischen dem ersten Bericht und heute, für die es noch keinen Bericht gibt.
// Neueste zuerst. Nach Ausbildungsende wird nicht mehr gezählt.
export function fehlendeWochen(
  vorhandeneVon: string[],
  heute: string,
  ausbildungsende: string | null,
): string[] {
  if (vorhandeneVon.length === 0) return [];

  const vorhanden = new Set(vorhandeneVon.map((von) => datumAlsText(wochenMontag(datumLesen(von)))));
  const start = [...vorhanden].sort()[0];

  let ende = wochenMontag(datumLesen(heute));
  if (ausbildungsende) {
    const endeMontag = wochenMontag(datumLesen(ausbildungsende));
    if (endeMontag < ende) ende = endeMontag;
  }

  const fehlend: string[] = [];
  // max. ~4 Jahre, damit bei kaputten Daten keine Endlosschleife entsteht
  for (let woche = datumLesen(start), i = 0; woche <= ende && i < 260; woche = tageAddieren(woche, 7), i++) {
    const text = datumAlsText(woche);
    if (!vorhanden.has(text)) fehlend.push(text);
  }
  return fehlend.reverse();
}
