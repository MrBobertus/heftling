"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { NotenuebersichtRepository } from "@/lib/repositories/NotenuebersichtRepository";
import type { Notenuebersicht } from "@/lib/models";
import { EINGABE } from "@/components/noten/NeueNotenuebersicht";

// Titel/Schuljahr ändern und Notenübersicht löschen (mit Bestätigung)
export function UebersichtBearbeiten({ uebersicht }: { uebersicht: Notenuebersicht }) {
  const [modus, setModus] = useState<"zu" | "aendern" | "loeschen">("zu");
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();
  const repo = () => new NotenuebersichtRepository(createClient());

  async function speichern(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setFehler(null);
    setLaedt(true);
    try {
      await repo().aendern(uebersicht.id, {
        titel: String(f.get("titel")).trim(),
        schuljahr: String(f.get("schuljahr")).trim() || null,
      });
      setModus("zu");
      router.refresh();
    } catch (e) {
      setFehler((e as Error).message);
    } finally {
      setLaedt(false);
    }
  }

  async function loeschen() {
    setFehler(null);
    setLaedt(true);
    try {
      await repo().loeschen(uebersicht.id);
      router.push("/noten");
      router.refresh();
    } catch (e) {
      setFehler((e as Error).message);
      setLaedt(false);
    }
  }

  if (modus === "aendern") {
    return (
      <form onSubmit={speichern} className="flex flex-col gap-3 rounded-2xl bg-secondary/20 p-4">
        <label className="flex flex-col gap-1 text-sm">
          Titel
          <input name="titel" required maxLength={100} defaultValue={uebersicht.titel} className={EINGABE} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Schuljahr (optional)
          <input name="schuljahr" maxLength={20} defaultValue={uebersicht.schuljahr ?? ""} className={EINGABE} />
        </label>
        {fehler && <p className="text-sm">{fehler}</p>}
        <div className="flex gap-2">
          <button disabled={laedt} className="rounded-xl bg-primary px-4 py-2 font-semibold text-white disabled:opacity-60">
            {laedt ? "Speichert…" : "Speichern"}
          </button>
          <button type="button" onClick={() => setModus("zu")} className="rounded-xl px-4 py-2 text-muted hover:bg-secondary/30">
            Abbrechen
          </button>
        </div>
      </form>
    );
  }

  if (modus === "loeschen") {
    return (
      <div role="alertdialog" className="flex flex-col gap-3 rounded-2xl border border-highlight bg-highlight/10 p-4">
        <p className="font-semibold">„{uebersicht.titel}“ wirklich löschen?</p>
        <p className="text-sm text-muted">Alle Noten darin werden mitgelöscht. Das lässt sich nicht rückgängig machen.</p>
        {fehler && <p className="text-sm">{fehler}</p>}
        <div className="flex gap-2">
          <button onClick={loeschen} disabled={laedt} className="flex-1 rounded-xl bg-highlight px-4 py-2.5 font-semibold text-white disabled:opacity-60">
            {laedt ? "Wird gelöscht…" : "Endgültig löschen"}
          </button>
          <button onClick={() => setModus("zu")} className="rounded-xl px-4 py-2.5 text-muted hover:bg-secondary/30">
            Abbrechen
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center gap-4 text-sm text-muted">
      <button onClick={() => setModus("aendern")} className="underline-offset-2 hover:underline">Umbenennen</button>
      <button onClick={() => setModus("loeschen")} className="underline-offset-2 hover:underline">Notenübersicht löschen</button>
    </div>
  );
}
