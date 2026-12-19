import type { Note } from "@/lib/models";
import { EINGABE } from "@/components/noten/NeueNotenuebersicht";

// Eingabefelder einer Note, für Neu und Ändern
export function NoteFelder({ note, faecher }: { note?: Note; faecher: string[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <label className="col-span-2 flex flex-col gap-1 text-sm">
        Fach
        <input name="fach" required maxLength={100} list="faecher" defaultValue={note?.fach} className={EINGABE} />
        <datalist id="faecher">
          {faecher.map((f) => (
            <option key={f} value={f} />
          ))}
        </datalist>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Note (1–6)
        <input
          name="note"
          type="number"
          inputMode="decimal"
          required
          min={1}
          max={6}
          step={0.1}
          defaultValue={note?.note}
          className={EINGABE}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Datum
        <input name="datum" type="date" defaultValue={note?.datum ?? ""} className={EINGABE} />
      </label>
      <label className="col-span-2 flex flex-col gap-1 text-sm sm:col-span-4">
        Art (optional)
        <input name="bezeichnung" maxLength={100} placeholder="z. B. Klassenarbeit" defaultValue={note?.bezeichnung ?? ""} className={EINGABE} />
      </label>
    </div>
  );
}

export function noteLesen(daten: FormData) {
  const note = Number(String(daten.get("note")).replace(",", "."));
  if (!(note >= 1 && note <= 6)) throw new Error("Die Note muss zwischen 1 und 6 liegen.");
  return {
    fach: String(daten.get("fach")).trim(),
    note: Math.round(note * 10) / 10,
    bezeichnung: String(daten.get("bezeichnung")).trim() || null,
    datum: String(daten.get("datum")) || null,
  };
}
