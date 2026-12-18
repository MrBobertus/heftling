import type { Eintrag } from "@/lib/models";
import { datumAnzeigen } from "@/lib/woche";

const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr"];
export const EINGABE = "rounded-xl border border-secondary bg-background px-3 py-2 text-base";

// Eingabefelder eines Eintrags (Text, optional Tag und Uhrzeiten), für Neu und Ändern
export function EintragFelder({
  eintrag,
  tage,
  mitDatum,
  mitZeiten,
}: {
  eintrag?: Eintrag;
  tage: string[];
  mitDatum: boolean;
  mitZeiten: boolean;
}) {
  return (
    <>
      <textarea
        name="text"
        required
        rows={3}
        defaultValue={eintrag?.text}
        placeholder="Was hast du gemacht?"
        className={`${EINGABE} resize-y`}
      />
      {(mitDatum || mitZeiten) && (
        <div className="flex flex-wrap gap-2 text-sm">
          {mitDatum && (
            <select name="datum" defaultValue={eintrag?.datum ?? tage[0]} className={EINGABE}>
              {tage.map((tag, i) => (
                <option key={tag} value={tag}>
                  {WOCHENTAGE[i]}, {datumAnzeigen(tag)}
                </option>
              ))}
            </select>
          )}
          {mitZeiten && (
            <>
              <input name="von" type="time" defaultValue={eintrag?.von?.slice(0, 5) ?? ""} aria-label="von" className={EINGABE} />
              <input name="bis" type="time" defaultValue={eintrag?.bis?.slice(0, 5) ?? ""} aria-label="bis" className={EINGABE} />
            </>
          )}
        </div>
      )}
    </>
  );
}

// Formulardaten in die Felder für das Repository umwandeln
export function felderLesen(daten: FormData, mitDatum: boolean, mitZeiten: boolean) {
  return {
    text: String(daten.get("text")).trim(),
    ...(mitDatum ? { datum: String(daten.get("datum")) || null } : {}),
    ...(mitZeiten ? { von: String(daten.get("von")) || null, bis: String(daten.get("bis")) || null } : {}),
  };
}
