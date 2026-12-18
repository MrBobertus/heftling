import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { Bereich, Eintrag, Nachweis, Profil } from "@/lib/models";
import { datumAnzeigen, datumLesen, kalenderwoche } from "@/lib/woche";
import { pdfText, umbrechen } from "@/lib/pdf/text";

// Ausbildungsnachweis als PDF, angelehnt an die IHK-Vorlage (wöchentlich)

const A4 = { breite: 595.28, hoehe: 841.89 };
const RAND = 42;
const INHALT_BREITE = A4.breite - 2 * RAND;
const SCHWARZ = rgb(0.13, 0.13, 0.13);
const GRAU = rgb(0.42, 0.38, 0.35);
const LINIE = rgb(0.55, 0.55, 0.55);
const KOPF_HINTERGRUND = rgb(0.93, 0.93, 0.93);

const UEBERSCHRIFTEN: Record<string, string> = {
  Betrieb: "Betriebliche Tätigkeiten",
  Unterweisungen: "Unterweisungen, betrieblicher Unterricht, sonstige Schulungen",
  Berufsschule: "Themen des Berufsschulunterrichts",
};

const WOCHENTAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

export interface NachweisPdfDaten {
  profil: Profil;
  nachweis: Nachweis;
  bereiche: Bereich[];
  eintraege: Eintrag[];
}

function eintragText(eintrag: Eintrag): string {
  const teile: string[] = [];
  if (eintrag.datum) {
    teile.push(`${WOCHENTAGE[datumLesen(eintrag.datum).getUTCDay()]}, ${datumAnzeigen(eintrag.datum).slice(0, 6)}`);
  }
  if (eintrag.von) teile.push(`${eintrag.von.slice(0, 5)}${eintrag.bis ? `–${eintrag.bis.slice(0, 5)}` : ""}`);
  return teile.length > 0 ? `${teile.join(" ")}: ${eintrag.text}` : eintrag.text;
}

export async function nachweisPdfErstellen({ profil, nachweis, bereiche, eintraege }: NachweisPdfDaten): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Ausbildungsnachweis Nr. ${nachweis.nummer}`);
  pdf.setAuthor(`${profil.vorname} ${profil.nachname}`);
  pdf.setCreator("Heftling");

  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const fett = await pdf.embedFont(StandardFonts.HelveticaBold);

  let seite: PDFPage = pdf.addPage([A4.breite, A4.hoehe]);
  let y = A4.hoehe - RAND;

  function text(inhalt: string, x: number, yPos: number, groesse: number, font: PDFFont = normal, farbe = SCHWARZ) {
    seite.drawText(pdfText(font, inhalt), { x, y: yPos, size: groesse, font, color: farbe });
  }

  function neueSeite() {
    seite = pdf.addPage([A4.breite, A4.hoehe]);
    y = A4.hoehe - RAND;
  }

  // --- Kopf ---
  text("Ausbildungsnachweis", RAND, y - 18, 18, fett);
  const nrText = `Nr. ${nachweis.nummer}`;
  text(nrText, A4.breite - RAND - fett.widthOfTextAtSize(nrText, 18), y - 18, 18, fett);
  y -= 34;

  const spalte = INHALT_BREITE / 2;
  const kopfFelder: [string, string][] = [
    ["Name, Vorname", `${profil.nachname}, ${profil.vorname}`],
    ["Ausbildungsberuf", profil.ausbildungsberuf],
    ["Ausbildungsjahr", `${nachweis.ausbildungsjahr}.`],
    ["Abteilung", nachweis.abteilung ?? profil.abteilung ?? ""],
    [
      "Ausbildungswoche",
      `vom ${datumAnzeigen(nachweis.zeitraum_von)} bis ${datumAnzeigen(nachweis.zeitraum_bis)}`,
    ],
    ["Kalenderwoche", String(kalenderwoche(datumLesen(nachweis.zeitraum_von)))],
  ];

  for (let i = 0; i < kopfFelder.length; i += 2) {
    for (let j = 0; j < 2; j++) {
      const [label, wert] = kopfFelder[i + j];
      const x = RAND + j * spalte;
      text(label, x, y - 9, 8, normal, GRAU);
      text(wert, x, y - 22, 11);
      seite.drawLine({ start: { x, y: y - 26 }, end: { x: x + spalte - 12, y: y - 26 }, thickness: 0.5, color: LINIE });
    }
    y -= 34;
  }
  y -= 8;

  // --- Bereiche ---
  const SCHRIFT = 10;
  const ZEILE = 13.5;
  const KOPF_HOEHE = 18;
  const UNTERSCHRIFT_HOEHE = 96;

  const zeilenProBereich = bereiche.map((bereich) =>
    eintraege
      .filter((e) => e.bereich_id === bereich.id)
      .flatMap((e) =>
        umbrechen(normal, eintragText(e), SCHRIFT, INHALT_BREITE - 24).map((zeile, i) => ({ zeile, punkt: i === 0 })),
      ),
  );

  // Passt alles auf eine Seite, werden die Kästen gleichmäßig auf die Seite verteilt
  const verfuegbar = y - RAND - UNTERSCHRIFT_HOEHE - bereiche.length * (KOPF_HOEHE + 10);
  const benoetigt = zeilenProBereich.reduce((summe, z) => summe + z.length * ZEILE + 12, 0);
  const MIN_KASTEN =
    bereiche.length > 0 && benoetigt <= verfuegbar ? Math.max(96, Math.floor(verfuegbar / bereiche.length) - 1) : 96;

  bereiche.forEach((bereich, index) => {
    const zeilen = zeilenProBereich[index];
    const ueberschrift = UEBERSCHRIFTEN[bereich.name] ?? bereich.name;
    const letzter = index === bereiche.length - 1;

    let rest = zeilen;
    let fortsetzung = false;
    do {
      // auf der letzten Seite Platz für die Unterschriften lassen
      const unten = RAND + (letzter ? UNTERSCHRIFT_HOEHE : 0);
      let platz = y - unten - KOPF_HOEHE - 12;
      if (platz < Math.min(MIN_KASTEN, rest.length * ZEILE + 12)) {
        neueSeite();
        platz = y - unten - KOPF_HOEHE - 12;
      }
      const passend = Math.max(1, Math.floor((platz - 8) / ZEILE));
      const jetzt = rest.slice(0, passend);
      rest = rest.slice(passend);

      // Kopfzeile des Kastens
      seite.drawRectangle({
        x: RAND, y: y - KOPF_HOEHE, width: INHALT_BREITE, height: KOPF_HOEHE,
        color: KOPF_HINTERGRUND, borderColor: LINIE, borderWidth: 0.7,
      });
      text(fortsetzung ? `${ueberschrift} (Fortsetzung)` : ueberschrift, RAND + 6, y - 12.5, 10, fett);
      y -= KOPF_HOEHE;

      const kastenHoehe = rest.length > 0 ? platz : Math.min(platz, Math.max(MIN_KASTEN, jetzt.length * ZEILE + 12));
      seite.drawRectangle({
        x: RAND, y: y - kastenHoehe, width: INHALT_BREITE, height: kastenHoehe,
        borderColor: LINIE, borderWidth: 0.7,
      });
      let zeileY = y - 6 - SCHRIFT;
      for (const { zeile, punkt } of jetzt) {
        if (punkt) text("•", RAND + 8, zeileY, SCHRIFT);
        text(zeile, RAND + 18, zeileY, SCHRIFT);
        zeileY -= ZEILE;
      }
      y -= kastenHoehe + 10;
      fortsetzung = true;
    } while (rest.length > 0);
  });

  // --- Unterschriften ---
  if (y - UNTERSCHRIFT_HOEHE < RAND) neueSeite();
  y -= 6;
  for (const zeile of umbrechen(
    normal,
    "Durch die nachfolgende Unterschrift wird die Richtigkeit und Vollständigkeit der obigen Angaben bestätigt.",
    8,
    INHALT_BREITE,
  )) {
    text(zeile, RAND, y - 8, 8, normal, GRAU);
    y -= 11;
  }
  y -= 44;
  const unterschriften = ["Datum, Unterschrift Auszubildende/r", "Datum, Unterschrift Ausbilder/in"];
  unterschriften.forEach((label, j) => {
    const x = RAND + j * spalte;
    seite.drawLine({ start: { x, y }, end: { x: x + spalte - 24, y }, thickness: 0.7, color: SCHWARZ });
    text(label, x, y - 11, 8, normal, GRAU);
  });

  // Seitenzahlen, falls es mehr als eine Seite ist
  const seiten = pdf.getPages();
  if (seiten.length > 1) {
    seiten.forEach((s, i) => {
      const nr = `Seite ${i + 1} von ${seiten.length}`;
      s.drawText(nr, { x: A4.breite - RAND - normal.widthOfTextAtSize(nr, 8), y: RAND / 2, size: 8, font: normal, color: GRAU });
    });
  }

  return pdf.save();
}
