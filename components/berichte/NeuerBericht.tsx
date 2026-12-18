"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { NachweisRepository } from "@/lib/repositories/NachweisRepository";
import { wocheAnzeigen } from "@/lib/woche";

function fehlertext(e: unknown) {
  const text = (e as Error).message;
  if (/duplicate|unique/i.test(text)) return "Diese Woche gibt es schon.";
  return text;
}

// Formular "Neuer Bericht": Tag auswählen, beim allerersten Bericht zusätzlich die Startnummer
export function NeuerBericht({ istErster, heute }: { istErster: boolean; heute: string }) {
  const [offen, setOffen] = useState(istErster);
  const [datum, setDatum] = useState(heute);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();

  async function anlegen(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFehler(null);
    setLaedt(true);

    try {
      const daten = new FormData(e.currentTarget);
      const nummer = istErster ? Number(daten.get("nummer")) : undefined;
      const id = await new NachweisRepository(createClient()).anlegen(datum, nummer);
      router.push(`/bericht/${id}`);
    } catch (e) {
      setFehler(fehlertext(e));
      setLaedt(false);
    }
  }

  if (!offen) {
    return (
      <button
        onClick={() => setOffen(true)}
        className="w-full rounded-2xl bg-primary px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-highlight active:scale-[0.99]"
      >
        + Neuer Bericht
      </button>
    );
  }

  return (
    <form onSubmit={anlegen} className="flex flex-col gap-4 rounded-2xl bg-secondary/20 p-4 shadow-sm">
      <h2 className="font-semibold">Neuer Bericht</h2>

      <label className="flex flex-col gap-1 text-sm">
        Irgendein Tag der Woche
        <input
          type="date"
          required
          value={datum}
          onChange={(e) => setDatum(e.target.value)}
          className="rounded-xl border border-secondary bg-background px-3 py-2 text-base"
        />
        {datum && <span className="text-muted">{wocheAnzeigen(datum)}</span>}
      </label>

      {istErster && (
        <label className="flex flex-col gap-1 text-sm">
          Nummer deines ersten Berichts
          <input
            name="nummer"
            type="number"
            min={1}
            defaultValue={1}
            required
            className="rounded-xl border border-secondary bg-background px-3 py-2 text-base"
          />
          <span className="text-muted">
            Falls du schon Berichte auf Papier geschrieben hast, mach mit der nächsten Nummer weiter.
          </span>
        </label>
      )}

      {fehler && <p className="rounded-xl bg-highlight/15 px-3 py-2 text-sm">{fehler}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={laedt}
          className="flex-1 rounded-xl bg-primary px-4 py-2.5 font-semibold text-white transition hover:bg-highlight disabled:opacity-60"
        >
          {laedt ? "Wird angelegt…" : "Anlegen"}
        </button>
        {!istErster && (
          <button
            type="button"
            onClick={() => setOffen(false)}
            className="rounded-xl px-4 py-2.5 text-muted hover:bg-secondary/30"
          >
            Abbrechen
          </button>
        )}
      </div>
    </form>
  );
}

// Kleiner Knopf, um eine fehlende Woche direkt anzulegen
export function WocheNachtragen({ datum }: { datum: string }) {
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const router = useRouter();

  async function anlegen() {
    setLaedt(true);
    setFehler(null);
    try {
      const id = await new NachweisRepository(createClient()).anlegen(datum);
      router.push(`/bericht/${id}`);
    } catch (e) {
      setFehler(fehlertext(e));
      setLaedt(false);
    }
  }

  return (
    <span className="flex shrink-0 flex-col items-end">
      <button
        onClick={anlegen}
        disabled={laedt}
        className="rounded-full border border-primary px-3 py-1 text-xs font-semibold text-primary hover:bg-primary hover:text-white disabled:opacity-60"
      >
        {laedt ? "…" : "Anlegen"}
      </button>
      {fehler && <span className="text-xs">{fehler}</span>}
    </span>
  );
}
