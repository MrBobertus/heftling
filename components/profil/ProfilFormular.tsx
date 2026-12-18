"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { ProfilRepository } from "@/lib/repositories/ProfilRepository";
import type { Profil, ProfilDaten } from "@/lib/models";

const EINGABE = "rounded-xl border border-secondary bg-background px-3 py-2 text-base";

// Profil anzeigen und ändern. Die Angaben stehen später auf jedem Ausbildungsnachweis.
export function ProfilFormular({ profil }: { profil: Profil }) {
  const [fehler, setFehler] = useState<string | null>(null);
  const [gespeichert, setGespeichert] = useState(false);
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();

  async function speichern(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFehler(null);
    setGespeichert(false);

    const f = new FormData(e.currentTarget);
    const daten: ProfilDaten = {
      vorname: String(f.get("vorname")).trim(),
      nachname: String(f.get("nachname")).trim(),
      ausbildungsberuf: String(f.get("ausbildungsberuf")).trim(),
      abteilung: String(f.get("abteilung")).trim() || null,
      ausbildungsbeginn: String(f.get("ausbildungsbeginn")),
      ausbildungsende: String(f.get("ausbildungsende")) || null,
      berichtsart: f.get("berichtsart") === "tag" ? "tag" : "woche",
      zeiten_erfassen: f.get("zeiten_erfassen") === "on",
    };

    if (daten.ausbildungsende && daten.ausbildungsende < daten.ausbildungsbeginn) {
      setFehler("Das Ausbildungsende darf nicht vor dem Ausbildungsbeginn liegen.");
      return;
    }

    setLaedt(true);
    try {
      await new ProfilRepository(createClient()).aendern(daten);
      setGespeichert(true);
      router.refresh();
    } catch (e) {
      const text = (e as Error).message;
      setFehler(/check/i.test(text) ? "Das Ausbildungsende darf nicht vor dem Ausbildungsbeginn liegen." : text);
    } finally {
      setLaedt(false);
    }
  }

  return (
    <form
      onSubmit={speichern}
      onChange={() => setGespeichert(false)}
      className="flex flex-col gap-4 rounded-2xl bg-secondary/20 p-4 shadow-sm"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          Vorname
          <input name="vorname" required defaultValue={profil.vorname} autoComplete="given-name" className={EINGABE} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Nachname
          <input name="nachname" required defaultValue={profil.nachname} autoComplete="family-name" className={EINGABE} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Ausbildungsberuf
          <input name="ausbildungsberuf" required defaultValue={profil.ausbildungsberuf} className={EINGABE} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Abteilung (optional)
          <input name="abteilung" defaultValue={profil.abteilung ?? ""} className={EINGABE} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Ausbildungsbeginn
          <input name="ausbildungsbeginn" type="date" required defaultValue={profil.ausbildungsbeginn} className={EINGABE} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Ausbildungsende (optional)
          <input name="ausbildungsende" type="date" defaultValue={profil.ausbildungsende ?? ""} className={EINGABE} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Berichtsart
          <select name="berichtsart" defaultValue={profil.berichtsart} className={EINGABE}>
            <option value="woche">Wochenbericht</option>
            <option value="tag">Tagesbericht</option>
          </select>
        </label>
        <label className="flex items-center gap-2 self-end py-2 text-sm">
          <input name="zeiten_erfassen" type="checkbox" defaultChecked={profil.zeiten_erfassen} className="h-5 w-5 accent-primary" />
          Uhrzeiten erfassen
        </label>
      </div>

      {fehler && <p className="rounded-xl bg-highlight/15 px-3 py-2 text-sm">{fehler}</p>}
      {gespeichert && <p className="text-sm text-primary">Gespeichert.</p>}

      <button
        type="submit"
        disabled={laedt}
        className="rounded-xl bg-primary px-4 py-2.5 font-semibold text-white hover:bg-highlight disabled:opacity-60 sm:self-start"
      >
        {laedt ? "Speichert…" : "Speichern"}
      </button>
    </form>
  );
}
