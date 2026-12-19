import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { Note, Notenuebersicht, Profil } from "@/lib/models";
import { datumAnzeigen, gesamtschnitt, nachFach, noteAnzeigen, schnittAnzeigen } from "@/lib/noten";
import { pdfText } from "@/lib/pdf/text";

// Notenübersicht als PDF: pro Fach eine Tabelle mit Noten und Schnitt, oben der Gesamtschnitt

const A4 = { breite: 595.28, hoehe: 841.89 };
const RAND = 42;
const BREITE = A4.breite - 2 * RAND;
const SCHWARZ = rgb(0.13, 0.13, 0.13);
const GRAU = rgb(0.42, 0.38, 0.35);
const LINIE = rgb(0.75, 0.75, 0.75);
const KOPF = rgb(0.93, 0.93, 0.93);

export async function notenPdfErstellen(profil: Profil, uebersicht: Notenuebersicht, noten: Note[]): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Notenübersicht ${uebersicht.titel}`);
  pdf.setAuthor(`${profil.vorname} ${profil.nachname}`);
  pdf.setCreator("Heftling");

  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const fett = await pdf.embedFont(StandardFonts.HelveticaBold);

  let seite: PDFPage = pdf.addPage([A4.breite, A4.hoehe]);
  let y = A4.hoehe - RAND;

  function text(inhalt: string, x: number, yPos: number, groesse: number, font: PDFFont = normal, farbe = SCHWARZ, maxBreite?: number) {
    let t = pdfText(font, inhalt);
    if (maxBreite) while (t.length > 1 && font.widthOfTextAtSize(t, groesse) > maxBreite) t = t.slice(0, -2) + "…";
    seite.drawText(t, { x, y: yPos, size: groesse, font, color: farbe });
  }

  function platz(hoehe: number) {
    if (y - hoehe < RAND) {
      seite = pdf.addPage([A4.breite, A4.hoehe]);
      y = A4.hoehe - RAND;
    }
  }

  const faecher = nachFach(noten);

  // Kopf
  text("Notenübersicht", RAND, y - 18, 18, fett);
  y -= 30;
  text(uebersicht.titel + (uebersicht.schuljahr ? ` (${uebersicht.schuljahr})` : ""), RAND, y - 12, 12, normal, SCHWARZ, BREITE);
  y -= 18;
  text(`${profil.nachname}, ${profil.vorname} · ${profil.ausbildungsberuf}`, RAND, y - 10, 10, normal, GRAU, BREITE);
  y -= 24;
  const gesamt = `Gesamtschnitt: ${schnittAnzeigen(gesamtschnitt(faecher))}`;
  text(gesamt, RAND, y - 12, 12, fett);
  text("(Durchschnitt der Fachnoten)", RAND + fett.widthOfTextAtSize(gesamt, 12) + 8, y - 12, 9, normal, GRAU);
  y -= 30;

  // Spalten: Art | Datum | Note
  const spalten = { art: RAND + 8, datum: RAND + BREITE - 150, note: RAND + BREITE - 50 };
  const ZEILE = 16;

  for (const fach of faecher) {
    platz(20 + 2 * ZEILE);
    seite.drawRectangle({ x: RAND, y: y - 20, width: BREITE, height: 20, color: KOPF });
    text(fach.name, RAND + 8, y - 14, 11, fett, SCHWARZ, BREITE - 140);
    const schnitt = `Schnitt ${schnittAnzeigen(fach.schnitt)}`;
    text(schnitt, RAND + BREITE - 8 - fett.widthOfTextAtSize(schnitt, 11), y - 14, 11, fett);
    y -= 20;

    for (const note of fach.noten) {
      platz(ZEILE);
      text(note.bezeichnung ?? "–", spalten.art, y - 11.5, 10, normal, SCHWARZ, spalten.datum - spalten.art - 10);
      text(note.datum ? datumAnzeigen(note.datum) : "", spalten.datum, y - 11.5, 10, normal, GRAU);
      text(noteAnzeigen(note.note), spalten.note, y - 11.5, 10, fett);
      seite.drawLine({ start: { x: RAND, y: y - ZEILE }, end: { x: RAND + BREITE, y: y - ZEILE }, thickness: 0.5, color: LINIE });
      y -= ZEILE;
    }
    y -= 14;
  }

  const seiten = pdf.getPages();
  if (seiten.length > 1) {
    seiten.forEach((s, i) => {
      const nr = `Seite ${i + 1} von ${seiten.length}`;
      s.drawText(nr, { x: A4.breite - RAND - normal.widthOfTextAtSize(nr, 8), y: RAND / 2, size: 8, font: normal, color: GRAU });
    });
  }

  return pdf.save();
}
