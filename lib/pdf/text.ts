import type { PDFFont } from "pdf-lib";

// Die Standardschriften im PDF (Helvetica) können nur WinAnsi-Zeichen.
// Umlaute und ß gehen, Emojis usw. werden durch "?" ersetzt, damit der Export nicht abbricht.
export function pdfText(font: PDFFont, text: string): string {
  let ergebnis = "";
  for (const zeichen of text.replace(/\t/g, "  ").replace(/\r/g, "")) {
    try {
      font.encodeText(zeichen);
      ergebnis += zeichen;
    } catch {
      ergebnis += "?";
    }
  }
  return ergebnis;
}

// Text in Zeilen aufteilen, die höchstens "breite" Punkte breit sind
export function umbrechen(font: PDFFont, text: string, groesse: number, breite: number): string[] {
  const zeilen: string[] = [];
  for (const absatz of text.replace(/\r/g, "").split("\n").map((a) => pdfText(font, a))) {
    let zeile = "";
    for (const wort of absatz.split(" ")) {
      const versuch = zeile ? `${zeile} ${wort}` : wort;
      if (font.widthOfTextAtSize(versuch, groesse) <= breite) {
        zeile = versuch;
        continue;
      }
      if (zeile) zeilen.push(zeile);
      // sehr lange Wörter hart umbrechen
      zeile = "";
      for (const zeichen of wort) {
        if (font.widthOfTextAtSize(zeile + zeichen, groesse) > breite) {
          zeilen.push(zeile);
          zeile = "";
        }
        zeile += zeichen;
      }
    }
    zeilen.push(zeile);
  }
  return zeilen;
}
