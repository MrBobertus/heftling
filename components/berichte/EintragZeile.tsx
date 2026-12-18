"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { EintragRepository } from "@/lib/repositories/EintragRepository";
import type { Eintrag } from "@/lib/models";
import { datumAnzeigen } from "@/lib/woche";
import { EintragFelder, felderLesen } from "@/components/berichte/EintragFelder";

// Ein Eintrag: anzeigen, ändern, löschen
export function EintragZeile({
  eintrag,
  tage,
  mitDatum,
  mitZeiten,
}: {
  eintrag: Eintrag;
  tage: string[];
  mitDatum: boolean;
  mitZeiten: boolean;
}) {
  const [modus, setModus] = useState<"anzeigen" | "aendern" | "loeschen">("anzeigen");
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();

  async function ausfuehren(aktion: () => Promise<void>) {
    setFehler(null);
    setLaedt(true);
    try {
      await aktion();
      setModus("anzeigen");
      router.refresh();
    } catch (e) {
      setFehler((e as Error).message);
    } finally {
      setLaedt(false);
    }
  }

  function speichern(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const felder = felderLesen(new FormData(e.currentTarget), mitDatum, mitZeiten);
    ausfuehren(() => new EintragRepository(createClient()).aendern(eintrag.id, felder));
  }

  if (modus === "aendern") {
    return (
      <li>
        <form onSubmit={speichern} className="flex flex-col gap-2">
          <EintragFelder eintrag={eintrag} tage={tage} mitDatum={mitDatum} mitZeiten={mitZeiten} />
          {fehler && <p className="text-sm">{fehler}</p>}
          <div className="flex gap-2">
            <button disabled={laedt} className="rounded-xl bg-primary px-4 py-2 font-semibold text-white disabled:opacity-60">
              {laedt ? "Speichert…" : "Speichern"}
            </button>
            <button type="button" onClick={() => setModus("anzeigen")} className="rounded-xl px-4 py-2 text-muted hover:bg-secondary/30">
              Abbrechen
            </button>
          </div>
        </form>
      </li>
    );
  }

  const zusatz = [
    mitDatum && eintrag.datum ? datumAnzeigen(eintrag.datum) : null,
    mitZeiten && eintrag.von ? `${eintrag.von.slice(0, 5)}${eintrag.bis ? `–${eintrag.bis.slice(0, 5)}` : ""}` : null,
  ].filter(Boolean);

  return (
    <li className="rounded-xl bg-secondary/15 p-3">
      {zusatz.length > 0 && <p className="text-xs text-muted">{zusatz.join(" · ")}</p>}
      <p className="whitespace-pre-wrap">{eintrag.text}</p>

      {modus === "loeschen" ? (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <span>Eintrag löschen?</span>
          <button
            disabled={laedt}
            onClick={() => ausfuehren(() => new EintragRepository(createClient()).loeschen(eintrag.id))}
            className="rounded-full bg-highlight px-3 py-1 font-semibold text-white disabled:opacity-60"
          >
            Ja, löschen
          </button>
          <button onClick={() => setModus("anzeigen")} className="rounded-full px-3 py-1 text-muted hover:bg-secondary/30">
            Nein
          </button>
        </div>
      ) : (
        <div className="mt-1 flex gap-3 text-sm text-muted">
          <button onClick={() => setModus("aendern")} className="hover:text-primary">Ändern</button>
          <button onClick={() => setModus("loeschen")} className="hover:text-primary">Löschen</button>
        </div>
      )}
      {fehler && <p className="mt-1 text-sm">{fehler}</p>}
    </li>
  );
}
